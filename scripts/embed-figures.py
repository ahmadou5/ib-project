#!/usr/bin/env python3
"""
Post-process compiled cs-project-guide .docx chapters to replace plain-text
Markdown image paragraphs (`![alt](figures/figure-x-y.png)`) with real centered
OOXML inline `<w:drawing>` images (with `<w:keepNext/>` so images stay bound to
their 10 pt captions below), and re-export updated .docx files to .pdf via
headless LibreOffice.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "chapters"

IMG_RE = re.compile(r"^!\[([^\]]*)\]\(([^)\s]+)\)$")

NS_W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
NS_PIC = "http://schemas.openxmlformats.org/drawingml/2006/picture"
NS_CT = "http://schemas.openxmlformats.org/package/2006/content-types"
NS_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
IMG_REL_TYPE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image"

EMU_PER_INCH = 914400
MAX_WIDTH_EMU = int(6.0 * EMU_PER_INCH)   # 6.0 in (fits 8.5 in Letter - 2x 1 in margins)
MAX_HEIGHT_EMU = int(7.0 * EMU_PER_INCH)  # 7.0 in (leaves room for caption & margins)


def register_xml_namespaces(xml_bytes: bytes) -> None:
    """Register every xmlns declaration from an XML file so ElementTree preserves prefixes."""
    for match in re.finditer(rb'xmlns:([A-Za-z0-9_-]+)="([^"]+)"', xml_bytes[:4096]):
        prefix = match.group(1).decode("utf-8")
        uri = match.group(2).decode("utf-8")
        ET.register_namespace(prefix, uri)
    # Also ensure drawing namespaces are registered cleanly
    ET.register_namespace("w", NS_W)
    ET.register_namespace("r", NS_R)
    ET.register_namespace("wp", NS_WP)
    ET.register_namespace("a", NS_A)
    ET.register_namespace("pic", NS_PIC)


def compute_emu_size(img_path: Path) -> tuple[int, int]:
    """Scale pixel dimensions proportionally to fit within 6.0 in x 7.0 in."""
    with Image.open(img_path) as im:
        px_w, px_h = im.size
    if px_w <= 0 or px_h <= 0:
        return MAX_WIDTH_EMU, int(MAX_WIDTH_EMU * 0.65)
    # Fill available width (6.0 in) while respecting max height (7.0 in)
    scale = min(MAX_WIDTH_EMU / px_w, MAX_HEIGHT_EMU / px_h)
    return int(round(px_w * scale)), int(round(px_h * scale))


def paragraph_text(p_elem: ET.Element) -> str:
    parts: list[str] = []
    for t in p_elem.iter(f"{{{NS_W}}}t"):
        if t.text:
            parts.append(t.text)
    return "".join(parts).strip()


def build_image_paragraph(
    rel_id: str,
    doc_pr_id: int,
    name: str,
    alt_text: str,
    cx: int,
    cy: int,
) -> ET.Element:
    """Construct a centered <w:p> containing a <w:drawing><wp:inline> image with keepNext."""
    safe_alt = (alt_text or name).replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;").replace(">", "&gt;")
    safe_name = name.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;").replace(">", "&gt;")

    xml_str = f"""
    <w:p xmlns:w="{NS_W}" xmlns:r="{NS_R}" xmlns:wp="{NS_WP}">
      <w:pPr>
        <w:keepNext/>
        <w:spacing w:before="160" w:after="100" w:line="240" w:lineRule="auto"/>
        <w:jc w:val="center"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:noProof/>
        </w:rPr>
        <w:drawing>
          <wp:inline distT="0" distB="0" distL="0" distR="0">
            <wp:extent cx="{cx}" cy="{cy}"/>
            <wp:effectExtent l="0" t="0" r="0" b="0"/>
            <wp:docPr id="{doc_pr_id}" name="{safe_name}" descr="{safe_alt}"/>
            <wp:cNvGraphicFramePr>
              <a:graphicFrameLocks xmlns:a="{NS_A}" noChangeAspect="1"/>
            </wp:cNvGraphicFramePr>
            <a:graphic xmlns:a="{NS_A}">
              <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:pic xmlns:pic="{NS_PIC}">
                  <pic:nvPicPr>
                    <pic:cNvPr id="{doc_pr_id}" name="{safe_name}" descr="{safe_alt}"/>
                    <pic:cNvPicPr>
                      <a:picLocks noChangeAspect="1"/>
                    </pic:cNvPicPr>
                  </pic:nvPicPr>
                  <pic:blipFill>
                    <a:blip r:embed="{rel_id}"/>
                    <a:stretch>
                      <a:fillRect/>
                    </a:stretch>
                  </pic:blipFill>
                  <pic:spPr>
                    <a:xfrm>
                      <a:off x="0" y="0"/>
                      <a:ext cx="{cx}" cy="{cy}"/>
                    </a:xfrm>
                    <a:prstGeom prst="rect">
                      <a:avLst/>
                    </a:prstGeom>
                  </pic:spPr>
                </pic:pic>
              </a:graphicData>
            </a:graphic>
          </wp:inline>
        </w:drawing>
      </w:r>
    </w:p>
    """
    return ET.fromstring(xml_str)


def next_rid(rels_root: ET.Element) -> int:
    max_id = 0
    for rel in rels_root:
        rid = rel.attrib.get("Id", "")
        m = re.match(r"rId(\d+)$", rid)
        if m:
            max_id = max(max_id, int(m.group(1)))
    return max_id + 1


def ensure_png_content_type(ct_bytes: bytes) -> bytes:
    ET.register_namespace("", NS_CT)
    root = ET.fromstring(ct_bytes)
    has_png = any(
        el.tag == f"{{{NS_CT}}}Default" and el.attrib.get("Extension", "").lower() == "png"
        for el in root
    )
    if not has_png:
        el = ET.Element(f"{{{NS_CT}}}Default", {"Extension": "png", "ContentType": "image/png"})
        root.insert(0, el)
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def process_docx(docx_path: Path) -> int:
    """Embed all markdown image paragraphs in a single .docx. Returns number embedded."""
    with zipfile.ZipFile(docx_path, "r") as zin:
        entries = {name: zin.read(name) for name in zin.namelist()}

    doc_bytes = entries["word/document.xml"]
    rels_bytes = entries["word/_rels/document.xml.rels"]
    ct_bytes = entries["[Content_Types].xml"]

    register_xml_namespaces(doc_bytes)
    doc_root = ET.fromstring(doc_bytes)
    body = doc_root.find(f"{{{NS_W}}}body")
    if body is None:
        return 0

    ET.register_namespace("", NS_REL)
    rels_root = ET.fromstring(rels_bytes)
    rid_counter = next_rid(rels_root)

    # Track already-present media numbers so we don't collide
    existing_media = [
        int(m.group(1))
        for name in entries
        if (m := re.match(r"word/media/image(\d+)\.png$", name))
    ]
    media_counter = (max(existing_media) if existing_media else 0) + 1
    doc_pr_counter = 100

    # Cache (resolved_path -> rel_id, media_name) so duplicates share media
    embedded_cache: dict[Path, tuple[str, str]] = {}
    embedded_count = 0

    # Walk direct children of <w:body> (and any nested containers if needed)
    children = list(body)
    for idx, child in enumerate(children):
        if child.tag != f"{{{NS_W}}}p":
            continue
        text = paragraph_text(child)
        m = IMG_RE.match(text)
        if not m:
            continue

        alt_text, rel_path = m.group(1), m.group(2)
        img_path = (CHAPTERS_DIR / rel_path).resolve()
        if not img_path.exists():
            raise FileNotFoundError(
                f"Image referenced in {docx_path.name} not found: {img_path}"
            )

        if img_path in embedded_cache:
            rel_id, media_name = embedded_cache[img_path]
        else:
            media_name = f"image{media_counter}.png"
            media_counter += 1
            media_zip_path = f"word/media/{media_name}"
            entries[media_zip_path] = img_path.read_bytes()

            rel_id = f"rId{rid_counter}"
            rid_counter += 1
            ET.SubElement(
                rels_root,
                f"{{{NS_REL}}}Relationship",
                {
                    "Id": rel_id,
                    "Type": IMG_REL_TYPE,
                    "Target": f"media/{media_name}",
                },
            )
            embedded_cache[img_path] = (rel_id, media_name)

        cx, cy = compute_emu_size(img_path)
        new_p = build_image_paragraph(
            rel_id=rel_id,
            doc_pr_id=doc_pr_counter,
            name=media_name,
            alt_text=alt_text,
            cx=cx,
            cy=cy,
        )
        doc_pr_counter += 1

        body.remove(child)
        body.insert(idx, new_p)
        embedded_count += 1

    if embedded_count == 0:
        return 0

    register_xml_namespaces(doc_bytes)
    entries["word/document.xml"] = ET.tostring(doc_root, encoding="utf-8", xml_declaration=True)
    ET.register_namespace("", NS_REL)
    entries["word/_rels/document.xml.rels"] = ET.tostring(
        rels_root, encoding="utf-8", xml_declaration=True
    )
    entries["[Content_Types].xml"] = ensure_png_content_type(ct_bytes)

    with tempfile.NamedTemporaryFile(delete=False, suffix=".docx", dir=str(docx_path.parent)) as tmp:
        tmp_path = Path(tmp.name)

    try:
        with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
            for name, data in entries.items():
                zout.writestr(name, data)
        shutil.move(str(tmp_path), str(docx_path))
    finally:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)

    return embedded_count


def export_pdfs(docx_paths: list[Path]) -> None:
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if not soffice:
        raise RuntimeError("LibreOffice (soffice) not found on PATH; cannot re-export PDFs.")

    lo_profile = Path("/tmp/lo-profile-thesis")
    lo_profile.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    env["HOME"] = "/tmp/lo-home-thesis"
    Path(env["HOME"]).mkdir(parents=True, exist_ok=True)

    cmd = [
        soffice,
        f"-env:UserInstallation=file://{lo_profile}",
        "--headless",
        "--convert-to",
        "pdf",
        "--outdir",
        str(CHAPTERS_DIR),
        *[str(p) for p in docx_paths],
    ]
    res = subprocess.run(cmd, env=env, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(
            f"LibreOffice PDF conversion failed ({res.returncode}):\n{res.stdout}\n{res.stderr}"
        )


def main() -> None:
    docx_files = sorted(CHAPTERS_DIR.glob("chapter-*.docx"))
    if not docx_files:
        print("No chapters/chapter-*.docx files found.")
        return

    updated: list[Path] = []
    for docx_path in docx_files:
        count = process_docx(docx_path)
        print(f"{docx_path.name}: embedded {count} figure(s)")
        if count > 0:
            updated.append(docx_path)

    if updated:
        print(f"Re-exporting {len(updated)} updated .docx file(s) to PDF via LibreOffice...")
        export_pdfs(updated)
        for p in updated:
            pdf_path = p.with_suffix(".pdf")
            size_kb = pdf_path.stat().st_size / 1024 if pdf_path.exists() else 0
            print(f"  -> {pdf_path.name} ({size_kb:.1f} KB)")
    else:
        print("No Markdown image lines found to embed.")


if __name__ == "__main__":
    main()

