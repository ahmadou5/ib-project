#!/usr/bin/env python3
"""
Generate high-resolution, print-ready thesis diagrams for the
Campus Notice Board and Event Aggregator (Northwest University Kano).

Outputs (all saved cleanly to chapters/figures/ with no duplicate captions):
  - figure-3-1.png : UML Use Case Diagram
  - figure-3-2.png : Proposed Three-Tier System Architecture Diagram
  - figure-3-3.png : Entity-Relationship Diagram (ERD) matching prisma/schema.prisma
  - figure-3-4.png : Home Page UI Wireframe
  - figure-3-5.png : Notice Listing UI Wireframe
  - figure-3-6.png : Notice Creation Form UI Wireframe
  - figure-4-1.png : Implemented System Architecture Diagram
"""

from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "chapters" / "figures"
OUT_DIR.mkdir(parents=True, exist_ok=True)

FONT_REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_ITAL = "/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf"
FONT_MONO = "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"
FONT_MONO_BOLD = "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"

# Print-friendly academic Indigo-Slate palette (clean in color & grayscale)
WHITE = "#FFFFFF"
CANVAS = "#FFFFFF"
INK = "#0F172A"
MUTED = "#475569"
SUBTLE = "#64748B"
BORDER = "#CBD5E1"
BORDER_DARK = "#94A3B8"
SURFACE = "#F8FAFC"
SURFACE_ALT = "#F1F5F9"
INDIGO_DARK = "#1E1B4B"
INDIGO = "#3730A3"
INDIGO_MID = "#4F46E5"
INDIGO_LIGHT = "#EEF2FF"
INDIGO_BORDER = "#A5B4FC"
TEAL_DARK = "#115E59"
TEAL_LIGHT = "#F0FDFA"
TEAL_BORDER = "#99F6E4"
AMBER_DARK = "#92400E"
AMBER_LIGHT = "#FFFBEB"
AMBER_BORDER = "#FCD34D"
SLATE_HEAD = "#1E293B"


def font(size: int, style: str = "reg") -> ImageFont.FreeTypeFont:
    path = {
        "reg": FONT_REG,
        "bold": FONT_BOLD,
        "ital": FONT_ITAL,
        "mono": FONT_MONO,
        "mono_bold": FONT_MONO_BOLD,
    }[style]
    return ImageFont.truetype(path, size)


def text_size(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont) -> tuple[int, int]:
    bbox = draw.textbbox((0, 0), text, font=f)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


def draw_centered_text(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    text: str,
    f: ImageFont.FreeTypeFont,
    fill: str = INK,
    line_gap: int = 6,
) -> None:
    lines = text.split("\n")
    heights = [text_size(draw, ln, f)[1] for ln in lines]
    total_h = sum(heights) + line_gap * (len(lines) - 1)
    y = cy - total_h / 2
    for ln, h in zip(lines, heights):
        w, _ = text_size(draw, ln, f)
        draw.text((cx - w / 2, y), ln, font=f, fill=fill)
        y += h + line_gap


def draw_rbox(
    draw: ImageDraw.ImageDraw,
    box: tuple[float, float, float, float],
    radius: int = 16,
    fill: str = WHITE,
    outline: str = BORDER,
    width: int = 2,
) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def draw_arrow(
    draw: ImageDraw.ImageDraw,
    p1: tuple[float, float],
    p2: tuple[float, float],
    color: str = MUTED,
    width: int = 3,
    head_len: float = 14,
    head_angle: float = 26,
    both: bool = False,
) -> None:
    draw.line([p1, p2], fill=color, width=width)
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    ang = math.atan2(dy, dx)
    rad = math.radians(head_angle)

    def head(tip: tuple[float, float], direction: float) -> None:
        left = (
            tip[0] - head_len * math.cos(direction - rad),
            tip[1] - head_len * math.sin(direction - rad),
        )
        right = (
            tip[0] - head_len * math.cos(direction + rad),
            tip[1] - head_len * math.sin(direction + rad),
        )
        draw.polygon([tip, left, right], fill=color)

    head(p2, ang)
    if both:
        head(p1, ang + math.pi)


def draw_stick_actor(
    draw: ImageDraw.ImageDraw, cx: float, cy: float, label: str, accent: str = INDIGO
) -> None:
    # Head
    r = 18
    draw.ellipse((cx - r, cy - 52 - r, cx + r, cy - 52 + r), fill=WHITE, outline=accent, width=3)
    # Torso
    draw.line((cx, cy - 34, cx, cy + 12), fill=accent, width=3)
    # Arms
    draw.line((cx - 26, cy - 16, cx + 26, cy - 16), fill=accent, width=3)
    # Legs
    draw.line((cx, cy + 12, cx - 22, cy + 48), fill=accent, width=3)
    draw.line((cx, cy + 12, cx + 22, cy + 48), fill=accent, width=3)
    # Label
    draw_centered_text(draw, cx, cy + 78, label, font(22, "bold"), fill=INK, line_gap=4)


def draw_banner_header(draw: ImageDraw.ImageDraw, width: int, title: str, subtitle: str) -> None:
    draw_centered_text(draw, width / 2, 42, title, font(30, "bold"), fill=INDIGO_DARK)
    draw_centered_text(draw, width / 2, 78, subtitle, font(19, "reg"), fill=SUBTLE)
    draw.line((60, 108, width - 60, 108), fill=BORDER, width=2)


# ---------------------------------------------------------------------------
# Figure 3.1: UML Use Case Diagram
# ---------------------------------------------------------------------------
def make_figure_3_1() -> None:
    W, H = 1800, 1180
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "Campus Notice Board & Event Aggregator — Use Case Model",
        "Actors, system boundary, and core functional use cases (FR-01 to FR-11)",
    )

    # System boundary box
    sys_box = (390, 145, 1410, 1125)
    draw_rbox(draw, sys_box, radius=22, fill=SURFACE, outline=INDIGO, width=3)
    draw_rbox(draw, (650, 126, 1150, 168), radius=10, fill=INDIGO, outline=INDIGO, width=1)
    draw_centered_text(
        draw, 900, 147, "Campus Notice Board System", font(21, "bold"), fill=WHITE
    )

    # Use case ovals: (key, cx, cy, label, fill, outline)
    use_cases = [
        ("register", 650, 240, "Register Account", INDIGO_LIGHT, INDIGO_MID),
        ("login", 1140, 240, "Authenticate / Login", INDIGO_LIGHT, INDIGO_MID),
        ("view", 650, 385, "View Active Notices", TEAL_LIGHT, TEAL_DARK),
        ("detail", 1140, 385, "View Notice Details", TEAL_LIGHT, TEAL_DARK),
        ("search", 650, 520, "Search Notices", TEAL_LIGHT, TEAL_DARK),
        ("filter", 1140, 520, "Filter by Dept / Category", TEAL_LIGHT, TEAL_DARK),
        ("create", 650, 675, "Create Notice", AMBER_LIGHT, AMBER_DARK),
        ("edit", 1140, 675, "Edit Own Notice", AMBER_LIGHT, AMBER_DARK),
        ("archive", 900, 795, "Archive Notice / Auto-Expire", AMBER_LIGHT, AMBER_DARK),
        ("users", 650, 935, "Manage User Accounts", INDIGO_LIGHT, INDIGO_DARK),
        ("depts", 1140, 935, "Manage Departments", INDIGO_LIGHT, INDIGO_DARK),
        ("clubs", 900, 1050, "Manage Student Clubs", INDIGO_LIGHT, INDIGO_DARK),
    ]

    uc_map: dict[str, tuple[float, float, float, float]] = {}
    rx, ry = 185, 42
    for key, cx, cy, label, fill, outline in use_cases:
        uc_map[key] = (cx - rx, cy - ry, cx + rx, cy + ry)

    # Actors: left side & right side
    actors = {
        "viewer": (180, 370, "Student / Staff\nViewer", TEAL_DARK),
        "dept": (180, 760, "Department\nPublisher", AMBER_DARK),
        "club": (1620, 440, "Club\nOfficer", AMBER_DARK),
        "admin": (1620, 860, "System\nAdministrator", INDIGO_DARK),
    }

    # Associations
    links = [
        ("viewer", ["register", "login", "view", "detail", "search", "filter"], "#0F766E"),
        ("dept", ["login", "view", "create", "edit", "archive"], "#B45309"),
        ("club", ["login", "view", "create", "edit", "archive"], "#B45309"),
        ("admin", ["login", "view", "create", "archive", "users", "depts", "clubs"], "#3730A3"),
    ]

    # Draw association lines first (behind ovals)
    for actor_key, targets, color in links:
        ax, ay, _, _ = actors[actor_key]
        is_left = ax < W / 2
        start = (ax + 44 if is_left else ax - 44, ay - 6)
        for t in targets:
            x0, y0, x1, y1 = uc_map[t]
            end = (x0 if is_left else x1, (y0 + y1) / 2)
            # For center ovals, connect neatly to left/right edge
            draw.line([start, end], fill=color, width=2)

    # Draw ovals & labels on top
    for key, cx, cy, label, fill, outline in use_cases:
        box = uc_map[key]
        draw.ellipse(box, fill=fill, outline=outline, width=3)
        draw_centered_text(draw, cx, cy, label, font(20, "bold"), fill=INK)

    # Draw actors
    for _, (ax, ay, label, color) in actors.items():
        draw_stick_actor(draw, ax, ay, label, accent=color)

    # Legend strip at bottom-left inside canvas
    img.save(OUT_DIR / "figure-3-1.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Figure 3.2: Proposed Three-Tier System Architecture
# ---------------------------------------------------------------------------
def make_figure_3_2() -> None:
    W, H = 1800, 1120
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "Proposed Three-Tier System Architecture",
        "Client presentation tier, Next.js application tier, and PostgreSQL relational data tier",
    )

    # Tier 1: Presentation
    t1 = (90, 150, 1710, 415)
    draw_rbox(draw, t1, radius=20, fill=INDIGO_LIGHT, outline=INDIGO_BORDER, width=3)
    draw_rbox(draw, (120, 170, 480, 214), radius=10, fill=INDIGO, outline=INDIGO)
    draw_centered_text(draw, 300, 192, "TIER 1 — PRESENTATION TIER", font(18, "bold"), fill=WHITE)
    draw.text((505, 180), "Web Browsers (Desktop, Tablet, Mobile) — HTTPS", font=font(19, "reg"), fill=INDIGO_DARK)

    p_boxes = [
        (130, 238, 610, 385, "Public & Guest Interface", "Landing Overview (/)\nPublic Notice Board (/notices)\nResponsive Tailwind CSS UI"),
        (650, 238, 1150, 385, "Authenticated Member Views", "Sign In & Registration (/login, /register)\nActive Notice Feed (/dashboard)\nSearch, Filter & Detail Sheet"),
        (1190, 238, 1670, 385, "Publisher & Admin Views", "Notice Publishing Form (/dashboard/notices/create)\nLive Card Preview & Expiry Controls\nAdmin Console (/admin)"),
    ]
    for x0, y0, x1, y1, title, desc in p_boxes:
        draw_rbox(draw, (x0, y0, x1, y1), radius=14, fill=WHITE, outline=INDIGO_BORDER, width=2)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 28, title, font(20, "bold"), fill=INDIGO_DARK)
        draw.line((x0 + 20, y0 + 50, x1 - 20, y0 + 50), fill=BORDER, width=1)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 100, desc, font(17, "reg"), fill=MUTED, line_gap=7)

    # Arrow Tier 1 <-> Tier 2
    draw_arrow(draw, (900, 418), (900, 502), color=INDIGO, width=4, both=True)
    draw_rbox(draw, (930, 438, 1340, 482), radius=8, fill=WHITE, outline=BORDER, width=2)
    draw_centered_text(draw, 1135, 460, "HTTPS / REST JSON + HttpOnly JWT Cookie", font(16, "mono_bold"), fill=INDIGO_DARK)

    # Tier 2: Application
    t2 = (90, 505, 1710, 795)
    draw_rbox(draw, t2, radius=20, fill=TEAL_LIGHT, outline=TEAL_BORDER, width=3)
    draw_rbox(draw, (120, 525, 500, 569), radius=10, fill=TEAL_DARK, outline=TEAL_DARK)
    draw_centered_text(draw, 310, 547, "TIER 2 — APPLICATION TIER", font(18, "bold"), fill=WHITE)
    draw.text((525, 535), "Next.js 16 App Router & Node.js Runtime (TypeScript 5)", font=font(19, "reg"), fill=TEAL_DARK)

    a_boxes = [
        (130, 592, 510, 765, "Auth & RBAC Middleware", "Edge JWT Verification (HS256)\nbcryptjs Password Hashing\nRole Guards: Admin, Publisher,\nClub Officer, Viewer"),
        (540, 592, 920, 765, "Notice Management API", "GET / POST /api/notices\nGET / PUT / DELETE /api/notices/[id]\nKeyword Search, Dept & Category\nFilters, Auto-Expiry Archiving"),
        (950, 592, 1310, 765, "Admin & Reference API", "GET /api/users (Admin)\nGET / POST /api/departments\nGET / POST /api/clubs\nZod Input Validation"),
        (1340, 592, 1670, 765, "Data Access Layer", "Prisma ORM Client\nType-Safe Query Builder\nParameterised SQL Queries\n(SQL Injection Prevention)"),
    ]
    for x0, y0, x1, y1, title, desc in a_boxes:
        draw_rbox(draw, (x0, y0, x1, y1), radius=14, fill=WHITE, outline=TEAL_BORDER, width=2)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 28, title, font(19, "bold"), fill=TEAL_DARK)
        draw.line((x0 + 18, y0 + 50, x1 - 18, y0 + 50), fill=BORDER, width=1)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 112, desc, font(16, "reg"), fill=MUTED, line_gap=7)

    # Arrow Tier 2 <-> Tier 3
    draw_arrow(draw, (900, 798), (900, 882), color=TEAL_DARK, width=4, both=True)
    draw_rbox(draw, (930, 818, 1345, 862), radius=8, fill=WHITE, outline=BORDER, width=2)
    draw_centered_text(draw, 1137, 840, "TCP / TLS via DATABASE_URL (Prisma Client)", font(16, "mono_bold"), fill=TEAL_DARK)

    # Tier 3: Data Tier
    t3 = (90, 885, 1710, 1075)
    draw_rbox(draw, t3, radius=20, fill=SURFACE_ALT, outline=BORDER_DARK, width=3)
    draw_rbox(draw, (120, 905, 440, 949), radius=10, fill=SLATE_HEAD, outline=SLATE_HEAD)
    draw_centered_text(draw, 280, 927, "TIER 3 — DATA TIER", font(18, "bold"), fill=WHITE)
    draw.text((465, 915), "PostgreSQL Relational Database (Normalised Schema & Indexes)", font=font(19, "reg"), fill=INK)

    d_boxes = [
        (130, 970, 500, 1048, "User Table", "id, email, passwordHash, role"),
        (530, 970, 900, 1048, "Notice Table", "id, title, category, dates, archived"),
        (930, 970, 1300, 1048, "Department Table", "id, name, code (UNIQUE)"),
        (1330, 970, 1670, 1048, "Club Table", "id, name, description"),
    ]
    for x0, y0, x1, y1, title, desc in d_boxes:
        draw_rbox(draw, (x0, y0, x1, y1), radius=12, fill=WHITE, outline=BORDER_DARK, width=2)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 24, title, font(18, "bold"), fill=INK)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 54, desc, font(13, "mono"), fill=MUTED)

    img.save(OUT_DIR / "figure-3-2.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Figure 3.3: Entity-Relationship Diagram (ERD)
# ---------------------------------------------------------------------------
def draw_erd_table(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    w: int,
    name: str,
    header_bg: str,
    rows: list[tuple[str, str, str]],
) -> tuple[int, int, int, int]:
    header_h = 48
    row_h = 34
    h = header_h + len(rows) * row_h + 10
    draw_rbox(draw, (x, y, x + w, y + h), radius=14, fill=WHITE, outline=header_bg, width=3)
    # Header fill
    draw.rounded_rectangle((x, y, x + w, y + header_h), radius=14, fill=header_bg)
    draw.rectangle((x, y + header_h - 14, x + w, y + header_h), fill=header_bg)
    draw_centered_text(draw, x + w / 2, y + header_h / 2, name, font(21, "bold"), fill=WHITE)

    ry = y + header_h + 6
    for tag, col, typ in rows:
        if tag:
            badge_bg = AMBER_LIGHT if tag == "PK" else INDIGO_LIGHT
            badge_fg = AMBER_DARK if tag == "PK" else INDIGO
            draw_rbox(draw, (x + 12, ry + 4, x + 56, ry + 28), radius=6, fill=badge_bg, outline=badge_fg, width=1)
            draw_centered_text(draw, x + 34, ry + 16, tag, font(13, "mono_bold"), fill=badge_fg)
        draw.text((x + 68, ry + 7), col, font=font(17, "mono_bold" if tag == "PK" else "mono"), fill=INK)
        tw, _ = text_size(draw, typ, font(15, "mono"))
        draw.text((x + w - tw - 16, ry + 8), typ, font=font(15, "mono"), fill=SUBTLE)
        if ry + row_h < y + h - 8:
            draw.line((x + 12, ry + row_h - 1, x + w - 12, ry + row_h - 1), fill=SURFACE_ALT, width=1)
        ry += row_h
    return (x, y, x + w, y + h)


def draw_crows_foot(
    draw: ImageDraw.ImageDraw,
    pts: list[tuple[float, float]],
    label: str,
    label_pos: tuple[float, float],
    one_side: str = "start",
    color: str = MUTED,
) -> None:
    for a, b in zip(pts, pts[1:]):
        draw.line([a, b], fill=color, width=3)

    # Helper to draw bar (1) or crow's foot (N) at endpoint
    def mark(end: tuple[float, float], prev: tuple[float, float], many: bool) -> None:
        dx, dy = end[0] - prev[0], end[1] - prev[1]
        length = math.hypot(dx, dy) or 1.0
        ux, uy = dx / length, dy / length
        px, py = -uy, ux  # perpendicular
        if many:
            base = (end[0] - ux * 16, end[1] - uy * 16)
            draw.line([base, (end[0] + px * 11, end[1] + py * 11)], fill=color, width=3)
            draw.line([base, (end[0] - px * 11, end[1] - py * 11)], fill=color, width=3)
            draw.line([base, end], fill=color, width=3)
            # optionality circle
            c = (end[0] - ux * 24, end[1] - uy * 24)
            draw.ellipse((c[0] - 5, c[1] - 5, c[0] + 5, c[1] + 5), fill=WHITE, outline=color, width=2)
        else:
            p_bar = (end[0] - ux * 12, end[1] - uy * 12)
            draw.line(
                [(p_bar[0] + px * 10, p_bar[1] + py * 10), (p_bar[0] - px * 10, p_bar[1] - py * 10)],
                fill=color,
                width=3,
            )

    if one_side == "start":
        mark(pts[0], pts[1], many=False)
        mark(pts[-1], pts[-2], many=True)
    else:
        mark(pts[0], pts[1], many=True)
        mark(pts[-1], pts[-2], many=False)

    tw, th = text_size(draw, label, font(15, "bold"))
    lx, ly = label_pos
    draw_rbox(draw, (lx - tw / 2 - 10, ly - th / 2 - 6, lx + tw / 2 + 10, ly + th / 2 + 6), radius=8, fill=WHITE, outline=BORDER, width=1)
    draw_centered_text(draw, lx, ly, label, font(15, "bold"), fill=INDIGO_DARK)


def make_figure_3_3() -> None:
    W, H = 1800, 1180
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "Entity-Relationship Diagram (ERD)",
        "Relational schema matching prisma/schema.prisma (PostgreSQL)",
    )

    dept_box = draw_erd_table(
        draw, 80, 175, 420, "Department", TEAL_DARK,
        [
            ("PK", "id", "Int (auto)"),
            ("", "name", "String"),
            ("", "code", "String (unique)"),
            ("", "createdAt", "DateTime"),
        ],
    )

    club_box = draw_erd_table(
        draw, 80, 720, 420, "Club", AMBER_DARK,
        [
            ("PK", "id", "Int (auto)"),
            ("", "name", "String"),
            ("", "description", "String?"),
            ("", "createdAt", "DateTime"),
        ],
    )

    user_box = draw_erd_table(
        draw, 670, 175, 450, "User", INDIGO,
        [
            ("PK", "id", "Int (auto)"),
            ("", "name", "String"),
            ("", "email", "String (unique)"),
            ("", "passwordHash", "String"),
            ("", "role", "Role (enum)"),
            ("FK", "departmentId", "Int?"),
            ("FK", "clubId", "Int?"),
            ("", "createdAt", "DateTime"),
            ("", "updatedAt", "DateTime"),
        ],
    )

    notice_box = draw_erd_table(
        draw, 1265, 175, 460, "Notice", SLATE_HEAD,
        [
            ("PK", "id", "Int (auto)"),
            ("", "title", "String"),
            ("", "body", "String"),
            ("", "category", "NoticeCategory"),
            ("", "startDate", "DateTime"),
            ("", "expiryDate", "DateTime"),
            ("", "archived", "Boolean"),
            ("FK", "publisherId", "Int"),
            ("FK", "departmentId", "Int?"),
            ("FK", "clubId", "Int?"),
            ("", "createdAt", "DateTime"),
            ("", "updatedAt", "DateTime"),
        ],
    )

    # Relationships
    # 1. Department 1 -- 0..N User
    draw_crows_foot(
        draw,
        [(dept_box[2], 275), (user_box[0], 275)],
        "1 : N (belongs to)",
        (585, 245),
        one_side="start",
        color=TEAL_DARK,
    )

    # 2. Club 1 -- 0..N User
    draw_crows_foot(
        draw,
        [(club_box[2], 795), (585, 795), (585, 435), (user_box[0], 435)],
        "1 : N (officer of)",
        (585, 620),
        one_side="start",
        color=AMBER_DARK,
    )

    # 3. User 1 -- 0..N Notice (publishes)
    draw_crows_foot(
        draw,
        [(user_box[2], 320), (notice_box[0], 320)],
        "1 : N (publishes)",
        (1192, 288),
        one_side="start",
        color=INDIGO,
    )

    # 4. Department 1 -- 0..N Notice (routed above tables)
    draw_crows_foot(
        draw,
        [(290, dept_box[1]), (290, 134), (1495, 134), (1495, notice_box[1])],
        "1 : N (department notices)",
        (895, 134),
        one_side="start",
        color=TEAL_DARK,
    )

    # 5. Club 1 -- 0..N Notice (routed below User to Notice)
    draw_crows_foot(
        draw,
        [(290, club_box[3]), (290, 965), (1495, 965), (1495, notice_box[3])],
        "1 : N (club event notices)",
        (895, 965),
        one_side="start",
        color=AMBER_DARK,
    )

    # Enum reference cards at bottom
    enum1 = (80, 1020, 860, 1135)
    draw_rbox(draw, enum1, radius=14, fill=INDIGO_LIGHT, outline=INDIGO_BORDER, width=2)
    draw.text((105, 1038), "Enum: Role", font=font(18, "bold"), fill=INDIGO_DARK)
    draw.text(
        (105, 1074),
        "ADMIN  |  DEPARTMENT_PUBLISHER  |  CLUB_OFFICER  |  VIEWER",
        font=font(17, "mono"),
        fill=INK,
    )

    enum2 = (920, 1020, 1725, 1135)
    draw_rbox(draw, enum2, radius=14, fill=SURFACE_ALT, outline=BORDER_DARK, width=2)
    draw.text((945, 1038), "Enum: NoticeCategory", font=font(18, "bold"), fill=INK)
    draw.text(
        (945, 1074),
        "TIMETABLE  |  EXAM_SCHEDULE  |  CLUB_EVENT",
        font=font(17, "mono"),
        fill=INK,
    )

    img.save(OUT_DIR / "figure-3-3.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Wireframe Helper (Figures 3.4, 3.5, 3.6)
# ---------------------------------------------------------------------------
def draw_browser_frame(draw: ImageDraw.ImageDraw, W: int, H: int, url: str) -> tuple[int, int, int, int]:
    frame = (70, 128, W - 70, H - 55)
    draw_rbox(draw, frame, radius=18, fill=WHITE, outline=BORDER_DARK, width=3)
    # Top chrome
    draw.rounded_rectangle((frame[0], frame[1], frame[2], frame[1] + 54), radius=18, fill=SURFACE_ALT)
    draw.rectangle((frame[0], frame[1] + 36, frame[2], frame[1] + 54), fill=SURFACE_ALT)
    draw.line((frame[0], frame[1] + 54, frame[2], frame[1] + 54), fill=BORDER_DARK, width=2)
    for i in range(3):
        cx = frame[0] + 28 + i * 24
        cy = frame[1] + 27
        draw.ellipse((cx - 7, cy - 7, cx + 7, cy + 7), fill=BORDER, outline=BORDER_DARK, width=1)
    # URL bar
    draw_rbox(draw, (frame[0] + 120, frame[1] + 11, frame[2] - 120, frame[1] + 43), radius=8, fill=WHITE, outline=BORDER, width=1)
    draw_centered_text(draw, W / 2, frame[1] + 27, url, font(16, "mono"), fill=MUTED)
    return (frame[0], frame[1] + 54, frame[2], frame[3])


def draw_placeholder_lines(
    draw: ImageDraw.ImageDraw, x: int, y: int, widths: list[int], h: int = 12, gap: int = 10, fill: str = "#CBD5E1"
) -> None:
    cy = y
    for w in widths:
        draw.rounded_rectangle((x, cy, x + w, cy + h), radius=5, fill=fill)
        cy += h + gap


# ---------------------------------------------------------------------------
# Figure 3.4: Home Page Wireframe
# ---------------------------------------------------------------------------
def make_figure_3_4() -> None:
    W, H = 1600, 1080
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "UI Wireframe — Home Page (/)",
        "Low-fidelity structural layout for landing overview, live notice preview, and entry actions",
    )

    x0, y0, x1, y1 = draw_browser_frame(draw, W, H, "https://campus-board.nwukano.edu.ng/")

    # Navbar
    draw.line((x0, y0 + 66, x1, y0 + 66), fill=BORDER, width=2)
    draw_rbox(draw, (x0 + 36, y0 + 17, x0 + 70, y0 + 51), radius=8, fill=INDIGO_LIGHT, outline=INDIGO, width=2)
    draw.text((x0 + 84, y0 + 23), "Campus Notice Board", font=font(20, "bold"), fill=INK)
    draw_rbox(draw, (x1 - 370, y0 + 18, x1 - 270, y0 + 48), radius=8, fill=SURFACE, outline=BORDER, width=1)
    draw_centered_text(draw, x1 - 320, y0 + 33, "Notices", font(15, "reg"), fill=MUTED)
    draw_rbox(draw, (x1 - 255, y0 + 18, x1 - 160, y0 + 48), radius=8, fill=SURFACE, outline=BORDER, width=1)
    draw_centered_text(draw, x1 - 207, y0 + 33, "Sign in", font(15, "reg"), fill=MUTED)
    draw_rbox(draw, (x1 - 145, y0 + 16, x1 - 36, y0 + 50), radius=8, fill=SLATE_HEAD, outline=SLATE_HEAD, width=1)
    draw_centered_text(draw, x1 - 90, y0 + 33, "Get started", font(15, "bold"), fill=WHITE)

    # Hero block
    cx = (x0 + x1) / 2
    draw_rbox(draw, (cx - 170, y0 + 96, cx + 170, y0 + 126), radius=14, fill=SURFACE_ALT, outline=BORDER, width=1)
    draw_centered_text(draw, cx, y0 + 111, "Northwest University Kano · Official Hub", font(14, "reg"), fill=MUTED)
    draw_centered_text(draw, cx, y0 + 178, "Campus notices, in one considered place", font(34, "bold"), fill=INK)
    draw_centered_text(
        draw, cx, y0 + 236,
        "Departmental timetables, examination schedules, and student club events\npublished online for access on any device.",
        font(17, "reg"), fill=MUTED, line_gap=6,
    )
    # CTA buttons
    draw_rbox(draw, (cx - 210, y0 + 286, cx - 10, y0 + 334), radius=10, fill=SLATE_HEAD, outline=SLATE_HEAD, width=2)
    draw_centered_text(draw, cx - 110, y0 + 310, "Browse active notices ->", font(16, "bold"), fill=WHITE)
    draw_rbox(draw, (cx + 12, y0 + 286, cx + 180, y0 + 334), radius=10, fill=WHITE, outline=BORDER_DARK, width=2)
    draw_centered_text(draw, cx + 96, y0 + 310, "How it works", font(16, "bold"), fill=INK)

    # Live preview wireframe card
    pv = (x0 + 180, y0 + 365, x1 - 180, y0 + 585)
    draw_rbox(draw, pv, radius=14, fill=SURFACE, outline=BORDER_DARK, width=2)
    draw.line((pv[0], pv[1] + 40, pv[2], pv[1] + 40), fill=BORDER, width=1)
    draw.text((pv[0] + 20, pv[1] + 12), "Live Active Notices Preview (3 newest items)", font=font(15, "mono"), fill=MUTED)
    for i, (cat, title) in enumerate([
        ("[Timetable]  [CSC]", "Second Semester Lecture Timetable Released"),
        ("[Exam Schedule]  [CSC]", "Mid-Semester Examination Schedule"),
        ("[Club Event]  [Tech Hub]", "Annual Campus Hackathon"),
    ]):
        ry = pv[1] + 54 + i * 54
        draw.text((pv[0] + 22, ry), cat, font=font(13, "mono_bold"), fill=INDIGO)
        draw.text((pv[0] + 240, ry - 1), title, font=font(16, "bold"), fill=INK)
        draw.text((pv[2] - 140, ry), "Expiry / Date ->", font=font(13, "mono"), fill=SUBTLE)
        if i < 2:
            draw.line((pv[0] + 16, ry + 38, pv[2] - 16, ry + 38), fill=BORDER, width=1)

    # 4 Metrics strip
    my0, my1 = y0 + 610, y0 + 695
    draw.line((x0 + 80, my0, x1 - 80, my0), fill=BORDER, width=1)
    draw.line((x0 + 80, my1, x1 - 80, my1), fill=BORDER, width=1)
    col_w = (x1 - x0 - 160) / 4
    for i, lbl in enumerate(["Active notices", "Departments", "Exam schedules", "Club events"]):
        mcx = x0 + 80 + col_w * (i + 0.5)
        draw_centered_text(draw, mcx, my0 + 28, "N", font(24, "mono_bold"), fill=INK)
        draw_centered_text(draw, mcx, my0 + 60, lbl, font(14, "reg"), fill=MUTED)
        if i < 3:
            lx = x0 + 80 + col_w * (i + 1)
            draw.line((lx, my0 + 12, lx, my1 - 12), fill=BORDER, width=1)

    # 3 Feature cards
    fy0, fy1 = y0 + 720, y1 - 24
    fw = (x1 - x0 - 160 - 40) / 3
    for i, (ft, fd) in enumerate([
        ("Always Current", "Auto-archiving by expiry date"),
        ("Role-Based Access", "Admin, Publisher, Officer, Viewer"),
        ("Any Device", "Responsive web architecture"),
    ]):
        fx0 = x0 + 80 + i * (fw + 20)
        draw_rbox(draw, (fx0, fy0, fx0 + fw, fy1), radius=12, fill=SURFACE, outline=BORDER, width=2)
        draw_rbox(draw, (fx0 + 20, fy0 + 18, fx0 + 54, fy0 + 52), radius=8, fill=SURFACE_ALT, outline=BORDER_DARK, width=1)
        draw.text((fx0 + 70, fy0 + 24), ft, font=font(17, "bold"), fill=INK)
        draw.text((fx0 + 20, fy0 + 66), fd, font=font(15, "reg"), fill=MUTED)

    img.save(OUT_DIR / "figure-3-4.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Figure 3.5: Notice Listing Wireframe
# ---------------------------------------------------------------------------
def make_figure_3_5() -> None:
    W, H = 1600, 1080
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "UI Wireframe — Notice Listing Page (/dashboard)",
        "Sidebar navigation, category segmented filter, keyword search, department dropdown, and notice detail sheet",
    )

    x0, y0, x1, y1 = draw_browser_frame(draw, W, H, "https://campus-board.nwukano.edu.ng/dashboard")

    # Sidebar
    sx1 = x0 + 260
    draw.rectangle((x0 + 2, y0 + 1, sx1, y1 - 2), fill=SURFACE)
    draw.line((sx1, y0, sx1, y1), fill=BORDER_DARK, width=2)
    draw.text((x0 + 24, y0 + 24), "Campus Board", font=font(20, "bold"), fill=INK)
    draw.line((x0, y0 + 66, sx1, y0 + 66), fill=BORDER, width=1)

    nav_items = [("Active Notices", True), ("Publish Notice", False), ("Administration", False)]
    for i, (lbl, active) in enumerate(nav_items):
        ny = y0 + 90 + i * 54
        draw_rbox(
            draw, (x0 + 18, ny, sx1 - 18, ny + 42), radius=10,
            fill=SLATE_HEAD if active else WHITE,
            outline=SLATE_HEAD if active else BORDER, width=1,
        )
        draw.text((x0 + 36, ny + 11), lbl, font=font(16, "bold" if active else "reg"), fill=WHITE if active else INK)

    # Sidebar account footer
    draw_rbox(draw, (x0 + 18, y1 - 122, sx1 - 18, y1 - 68), radius=10, fill=SURFACE_ALT, outline=BORDER, width=1)
    draw.text((x0 + 32, y1 - 108), "User Name / Role Badge", font=font(14, "bold"), fill=INK)
    draw_rbox(draw, (x0 + 18, y1 - 56, sx1 - 18, y1 - 18), radius=10, fill=WHITE, outline=BORDER_DARK, width=1)
    draw_centered_text(draw, (x0 + sx1) / 2, y1 - 37, "Sign out", font(15, "reg"), fill=MUTED)

    # Top bar inside main area
    mx0 = sx1
    draw.line((mx0, y0 + 66, x1, y0 + 66), fill=BORDER, width=1)
    draw.text((mx0 + 32, y0 + 22), "Active notices  [Count]", font=font(22, "bold"), fill=INK)
    draw_rbox(draw, (x1 - 180, y0 + 16, x1 - 28, y0 + 50), radius=10, fill=SLATE_HEAD, outline=SLATE_HEAD)
    draw_centered_text(draw, x1 - 104, y0 + 33, "+ Publish notice", font(15, "bold"), fill=WHITE)

    # Filter bar (fits cleanly left of the slide-over detail sheet)
    cards_area_x1 = x1 - 360
    fy = y0 + 92
    draw_rbox(draw, (mx0 + 32, fy, mx0 + 412, fy + 44), radius=10, fill=SURFACE_ALT, outline=BORDER, width=1)
    tabs = ["All", "Timetables", "Exams", "Clubs"]
    tw = 90
    for i, t in enumerate(tabs):
        tx = mx0 + 38 + i * (tw + 3)
        if i == 0:
            draw_rbox(draw, (tx, fy + 5, tx + tw, fy + 39), radius=8, fill=WHITE, outline=BORDER, width=1)
        draw_centered_text(draw, tx + tw / 2, fy + 22, t, font(14, "bold" if i == 0 else "reg"), fill=INK if i == 0 else MUTED)

    # Search input + dept select aligned with cards_area_x1
    draw_rbox(draw, (mx0 + 428, fy, mx0 + 618, fy + 44), radius=10, fill=WHITE, outline=BORDER_DARK, width=1)
    draw.text((mx0 + 442, fy + 13), "Search...", font=font(14, "reg"), fill=SUBTLE)
    draw_rbox(draw, (mx0 + 630, fy, cards_area_x1, fy + 44), radius=10, fill=WHITE, outline=BORDER_DARK, width=1)
    draw.text((mx0 + 644, fy + 13), "All depts     v", font=font(14, "reg"), fill=INK)

    # 2x2 Notice Cards Grid (left of slide-over detail sheet hint)
    cw = (cards_area_x1 - mx0 - 32 - 20) / 2
    ch = 250
    for idx in range(4):
        r, c = divmod(idx, 2)
        cx0 = mx0 + 32 + c * (cw + 20)
        cy0 = fy + 70 + r * (ch + 20)
        draw_rbox(draw, (cx0, cy0, cx0 + cw, cy0 + ch), radius=14, fill=WHITE, outline=BORDER_DARK if idx == 0 else BORDER, width=2)
        draw_rbox(draw, (cx0 + 18, cy0 + 18, cx0 + 128, cy0 + 44), radius=6, fill=SURFACE_ALT, outline=BORDER, width=1)
        draw_centered_text(draw, cx0 + 73, cy0 + 31, "Category", font(13, "bold"), fill=INDIGO)
        draw_rbox(draw, (cx0 + 138, cy0 + 18, cx0 + 210, cy0 + 44), radius=6, fill=SURFACE, outline=BORDER, width=1)
        draw_centered_text(draw, cx0 + 174, cy0 + 31, "DEPT", font(13, "mono"), fill=MUTED)
        draw.text((cx0 + cw - 92, cy0 + 23), "Nd left", font=font(13, "mono"), fill=SUBTLE)
        draw.text((cx0 + 18, cy0 + 64), f"Notice Title #{idx + 1}", font=font(18, "bold"), fill=INK)
        draw_placeholder_lines(draw, int(cx0 + 18), int(cy0 + 100), [int(cw - 44), int(cw - 60), int(cw - 110)])
        draw.line((cx0 + 18, cy0 + ch - 46, cx0 + cw - 18, cy0 + ch - 46), fill=SURFACE_ALT, width=1)
        draw.text((cx0 + 18, cy0 + ch - 32), "Publisher Name", font=font(13, "reg"), fill=MUTED)
        draw.text((cx0 + cw - 110, cy0 + ch - 32), "Date  ->", font=font(13, "mono"), fill=SUBTLE)

    # Right Slide-Over Notice Detail Sheet Wireframe
    sh0 = cards_area_x1 + 22
    draw_rbox(draw, (sh0, y0 + 68, x1 - 12, y1 - 12), radius=14, fill=SURFACE, outline=INDIGO, width=2)
    draw.text((sh0 + 20, y0 + 90), "Notice Detail Sheet", font=font(18, "bold"), fill=INDIGO_DARK)
    draw.text((x1 - 44, y0 + 90), "X", font=font(18, "bold"), fill=MUTED)
    draw.line((sh0, y0 + 126, x1 - 12, y0 + 126), fill=BORDER, width=1)
    draw.text((sh0 + 20, y0 + 144), "[Category]   [Department / Club]", font=font(13, "mono_bold"), fill=INDIGO)
    draw_rbox(draw, (sh0 + 20, y0 + 180, x1 - 32, y0 + 400), radius=10, fill=WHITE, outline=BORDER, width=1)
    draw.text((sh0 + 34, y0 + 198), "Full notice body text...", font=font(15, "bold"), fill=INK)
    draw_placeholder_lines(draw, int(sh0 + 34), int(y0 + 234), [240, 220, 235, 190, 210])
    draw_rbox(draw, (sh0 + 20, y0 + 422, sh0 + 165, y0 + 490), radius=10, fill=WHITE, outline=BORDER, width=1)
    draw_centered_text(draw, sh0 + 92, y0 + 456, "Start Date\nYYYY-MM-DD", font(13, "mono"), fill=MUTED)
    draw_rbox(draw, (sh0 + 178, y0 + 422, x1 - 32, y0 + 490), radius=10, fill=WHITE, outline=BORDER, width=1)
    draw_centered_text(draw, (sh0 + 178 + x1 - 32) / 2, y0 + 456, "Expiry Date\nYYYY-MM-DD", font(13, "mono"), fill=MUTED)
    draw_rbox(draw, (sh0 + 20, y0 + 520, sh0 + 150, y0 + 558), radius=8, fill=WHITE, outline=BORDER_DARK, width=1)
    draw_centered_text(draw, sh0 + 85, y0 + 539, "Copy notice", font(14, "reg"), fill=INK)
    draw_rbox(draw, (sh0 + 164, y0 + 520, x1 - 32, y0 + 558), radius=8, fill=SLATE_HEAD, outline=SLATE_HEAD)
    draw_centered_text(draw, (sh0 + 164 + x1 - 32) / 2, y0 + 539, "Archive (Owner)", font(14, "bold"), fill=WHITE)

    img.save(OUT_DIR / "figure-3-5.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Figure 3.6: Notice Creation Form Wireframe
# ---------------------------------------------------------------------------
def make_figure_3_6() -> None:
    W, H = 1600, 1080
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "UI Wireframe — Notice Creation Form (/dashboard/notices/create)",
        "Two-column publisher workflow with structured inputs, date window pickers, and live card preview",
    )

    x0, y0, x1, y1 = draw_browser_frame(draw, W, H, "https://campus-board.nwukano.edu.ng/dashboard/notices/create")

    # Top breadcrumb bar
    draw.line((x0, y0 + 62, x1, y0 + 62), fill=BORDER, width=1)
    draw.text((x0 + 36, y0 + 20), "<- Notices   /   Publish notice", font=font(18, "bold"), fill=INK)

    draw.text((x0 + 48, y0 + 88), "Publish a notice", font=font(28, "bold"), fill=INK)
    draw.text((x0 + 48, y0 + 126), "Announcements go live immediately and auto-archive after their expiry date.", font=font(16, "reg"), fill=MUTED)

    # Left Form Card
    fx0, fy0, fx1, fy1 = x0 + 48, y0 + 168, x0 + 880, y1 - 32
    draw_rbox(draw, (fx0, fy0, fx1, fy1), radius=16, fill=WHITE, outline=BORDER_DARK, width=2)

    draw.text((fx0 + 28, fy0 + 24), "Category", font=font(16, "bold"), fill=INK)
    cats = ["[x] Timetable", "[ ] Exam Schedule", "[ ] Club Event"]
    for i, c in enumerate(cats):
        bx = fx0 + 28 + i * 260
        draw_rbox(
            draw, (bx, fy0 + 52, bx + 244, fy0 + 96), radius=10,
            fill=INDIGO_LIGHT if i == 0 else SURFACE,
            outline=INDIGO if i == 0 else BORDER, width=2 if i == 0 else 1,
        )
        draw_centered_text(draw, bx + 122, fy0 + 74, c, font(15, "bold" if i == 0 else "reg"), fill=INDIGO_DARK if i == 0 else MUTED)

    draw.text((fx0 + 28, fy0 + 118), "Title", font=font(16, "bold"), fill=INK)
    draw.text((fx1 - 92, fy0 + 120), "0 / 200", font=font(13, "mono"), fill=SUBTLE)
    draw_rbox(draw, (fx0 + 28, fy0 + 146, fx1 - 28, fy0 + 190), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 44, fy0 + 159), "e.g. Second Semester Timetable Released", font=font(15, "reg"), fill=SUBTLE)

    draw.text((fx0 + 28, fy0 + 212), "Body", font=font(16, "bold"), fill=INK)
    draw_rbox(draw, (fx0 + 28, fy0 + 240, fx1 - 28, fy0 + 365), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 44, fy0 + 256), "Enter venues, dates, affected levels, and instructions...", font=font(15, "reg"), fill=SUBTLE)

    # Start / Expiry dates
    draw.text((fx0 + 28, fy0 + 388), "Effective from (Start Date)", font=font(15, "bold"), fill=INK)
    draw_rbox(draw, (fx0 + 28, fy0 + 414, fx0 + 402, fy0 + 458), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 44, fy0 + 427), "YYYY-MM-DD  HH:MM", font=font(15, "mono"), fill=MUTED)

    draw.text((fx0 + 430, fy0 + 388), "Expires on (Expiry Date)", font=font(15, "bold"), fill=INK)
    draw_rbox(draw, (fx0 + 430, fy0 + 414, fx1 - 28, fy0 + 458), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 446, fy0 + 427), "YYYY-MM-DD  HH:MM", font=font(15, "mono"), fill=MUTED)

    # Dept / Club selects
    draw.text((fx0 + 28, fy0 + 480), "Department (optional)", font=font(15, "bold"), fill=INK)
    draw_rbox(draw, (fx0 + 28, fy0 + 506, fx0 + 402, fy0 + 550), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 44, fy0 + 519), "Computer Science (CSC)          v", font=font(15, "reg"), fill=INK)

    draw.text((fx0 + 430, fy0 + 480), "Student Club (optional)", font=font(15, "bold"), fill=INK)
    draw_rbox(draw, (fx0 + 430, fy0 + 506, fx1 - 28, fy0 + 550), radius=10, fill=SURFACE, outline=BORDER_DARK, width=1)
    draw.text((fx0 + 446, fy0 + 519), "None                                       v", font=font(15, "reg"), fill=MUTED)

    # Submit bar
    draw.line((fx0 + 28, fy1 - 76, fx1 - 28, fy1 - 76), fill=BORDER, width=1)
    draw_rbox(draw, (fx1 - 310, fy1 - 60, fx1 - 196, fy1 - 18), radius=10, fill=WHITE, outline=BORDER_DARK, width=1)
    draw_centered_text(draw, fx1 - 253, fy1 - 39, "Cancel", font(15, "reg"), fill=INK)
    draw_rbox(draw, (fx1 - 180, fy1 - 60, fx1 - 28, fy1 - 18), radius=10, fill=SLATE_HEAD, outline=SLATE_HEAD)
    draw_centered_text(draw, fx1 - 104, fy1 - 39, "Publish notice", font(15, "bold"), fill=WHITE)

    # Right Live Preview Pane
    px0, py0, px1, py1 = fx1 + 36, fy0, x1 - 48, fy0 + 340
    draw.text((px0 + 4, py0 - 28), "LIVE BOARD PREVIEW", font=font(14, "mono_bold"), fill=SUBTLE)
    draw_rbox(draw, (px0, py0, px1, py1), radius=16, fill=SURFACE, outline=INDIGO_BORDER, width=2)
    draw_rbox(draw, (px0 + 22, py0 + 22, px0 + 132, py0 + 50), radius=6, fill=INDIGO_LIGHT, outline=INDIGO, width=1)
    draw_centered_text(draw, px0 + 77, py0 + 36, "Timetable", font(14, "bold"), fill=INDIGO)
    draw_rbox(draw, (px0 + 144, py0 + 22, px0 + 216, py0 + 50), radius=6, fill=WHITE, outline=BORDER, width=1)
    draw_centered_text(draw, px0 + 180, py0 + 36, "CSC", font(14, "mono"), fill=MUTED)
    draw.text((px1 - 80, py0 + 28), "Active", font=font(13, "mono"), fill=SUBTLE)
    draw.text((px0 + 22, py0 + 76), "Live notice title preview...", font=font(20, "bold"), fill=INK)
    draw_placeholder_lines(draw, int(px0 + 22), int(py0 + 118), [int(px1 - px0 - 52), int(px1 - px0 - 70), int(px1 - px0 - 120)])
    draw.line((px0 + 22, py1 - 54, px1 - 22, py1 - 54), fill=BORDER, width=1)
    draw.text((px0 + 22, py1 - 36), "You · Publisher", font=font(14, "reg"), fill=MUTED)
    draw.text((px1 - 132, py1 - 36), "Until Expiry", font=font(14, "mono"), fill=SUBTLE)

    # Validation annotation card below preview
    ax0, ay0, ax1, ay1 = px0, py1 + 28, px1, py1 + 195
    draw_rbox(draw, (ax0, ay0, ax1, ay1), radius=14, fill=SURFACE_ALT, outline=BORDER, width=1)
    draw.text((ax0 + 20, ay0 + 18), "Validation & Behaviour Notes", font=font(16, "bold"), fill=INK)
    draw.text(
        (ax0 + 20, ay0 + 50),
        "- Expiry date must be after start date\n- Title: 2-200 chars; Body: min 5 chars\n- POST /api/notices (Publisher / Admin)\n- Redirects to /dashboard on success",
        font=font(14, "reg"),
        fill=MUTED,
        spacing=8,
    )

    img.save(OUT_DIR / "figure-3-6.png", dpi=(300, 300))


# ---------------------------------------------------------------------------
# Figure 4.1: Implemented System Architecture Diagram
# ---------------------------------------------------------------------------
def make_figure_4_1() -> None:
    W, H = 1800, 1220
    img = Image.new("RGB", (W, H), CANVAS)
    draw = ImageDraw.Draw(img)
    draw_banner_header(
        draw,
        W,
        "Implemented System Architecture — Campus Notice Board",
        "Next.js 16.4.6 App Router, Edge JWT Middleware, REST API Route Handlers, and Data Layer",
    )

    # Layer 1: Browser / Client UI
    l1 = (70, 138, 1730, 395)
    draw_rbox(draw, l1, radius=18, fill=INDIGO_LIGHT, outline=INDIGO_BORDER, width=3)
    draw.text((100, 155), "PRESENTATION LAYER — Next.js 16.4.6 + React 19.3 + Tailwind CSS 4.3 (TypeScript 5)", font=font(20, "bold"), fill=INDIGO_DARK)

    ui_cards = [
        (100, 198, 405, 368, "Public Routes", "/ (Landing + Preview)\n/notices (Guest Board)\n/login & /register"),
        (430, 198, 760, 368, "Authenticated Views", "/dashboard (Notice Feed)\n/dashboard/notices/create\n/admin (Admin Console)"),
        (785, 198, 1170, 368, "Design System & UI", "Indigo Circle Tokens (OKLCH)\nManrope + JetBrains Mono\nFluidSheet Spring Drawer\nLight / Dark Theme Toggle"),
        (1195, 198, 1700, 368, "Client State & Hooks", "useNotices() Filter Hook\nSSR-Safe Intl Date Formatting\nLive Notice Card Preview\nInstant Search & Category Tabs"),
    ]
    for x0, y0, x1, y1, title, body in ui_cards:
        draw_rbox(draw, (x0, y0, x1, y1), radius=12, fill=WHITE, outline=INDIGO_BORDER, width=2)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 26, title, font(18, "bold"), fill=INDIGO_DARK)
        draw.line((x0 + 16, y0 + 46, x1 - 16, y0 + 46), fill=BORDER, width=1)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 108, body, font(15, "mono"), fill=MUTED, line_gap=7)

    # Arrow to Middleware
    draw_arrow(draw, (900, 398), (900, 460), color=INDIGO, width=4, both=True)

    # Layer 2: Edge Middleware Security Gate
    l2 = (70, 463, 1730, 585)
    draw_rbox(draw, l2, radius=18, fill=AMBER_LIGHT, outline=AMBER_BORDER, width=3)
    draw.text((100, 480), "SECURITY & ROUTING GATE — middleware.ts (Edge Runtime)", font=font(20, "bold"), fill=AMBER_DARK)
    draw_centered_text(
        draw, 900, 540,
        "Web Crypto API (crypto.subtle) HS256 JWT Verification  ·  HttpOnly session-token Cookie  ·  Route Guards (/dashboard/*, /admin/*)  ·  Role Enforcement",
        font(17, "mono_bold"), fill=INK,
    )

    # Arrow to API Layer
    draw_arrow(draw, (900, 588), (900, 650), color=AMBER_DARK, width=4, both=True)

    # Layer 3: Next.js API Route Handlers
    l3 = (70, 653, 1730, 915)
    draw_rbox(draw, l3, radius=18, fill=TEAL_LIGHT, outline=TEAL_BORDER, width=3)
    draw.text((100, 670), "APPLICATION & API LAYER — Next.js Route Handlers (Node.js + Zod 4 Validation + bcryptjs)", font=font(20, "bold"), fill=TEAL_DARK)

    api_cards = [
        (100, 712, 475, 888, "Auth Endpoints", "POST /api/auth/register\nPOST /api/auth/login\nPOST /api/auth/logout\nGET  /api/auth/me"),
        (500, 712, 940, 888, "Notice Endpoints", "GET  /api/notices (search/filter)\nPOST /api/notices (Publisher/Admin)\nGET  /api/notices/[id]\nPUT / DELETE /api/notices/[id]"),
        (965, 712, 1345, 888, "Reference Data APIs", "GET / POST /api/departments\nGET / POST /api/clubs\nGET /api/users (Admin only)\nRole-based requireRole()"),
        (1370, 712, 1700, 888, "Core Libraries", "src/lib/auth.ts (JWT/bcrypt)\nsrc/lib/date.ts (UTC Intl)\nsrc/lib/utils.ts (cn helper)\nsrc/types/index.ts"),
    ]
    for x0, y0, x1, y1, title, body in api_cards:
        draw_rbox(draw, (x0, y0, x1, y1), radius=12, fill=WHITE, outline=TEAL_BORDER, width=2)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 26, title, font(18, "bold"), fill=TEAL_DARK)
        draw.line((x0 + 16, y0 + 46, x1 - 16, y0 + 46), fill=BORDER, width=1)
        draw_centered_text(draw, (x0 + x1) / 2, y0 + 112, body, font(15, "mono"), fill=MUTED, line_gap=7)

    # Arrow to Data Layer
    draw_arrow(draw, (520, 918), (520, 982), color=TEAL_DARK, width=4, both=True)
    draw_arrow(draw, (1280, 918), (1280, 982), color=SLATE_HEAD, width=4, both=True)

    # Layer 4: Data Persistence Layer (Split: Demo Store + Prisma/PostgreSQL)
    l4_left = (70, 985, 875, 1175)
    draw_rbox(draw, l4_left, radius=18, fill=SURFACE_ALT, outline=INDIGO_BORDER, width=3)
    draw.text((100, 1004), "ACTIVE DEMO DATA STORE — src/lib/dummy-data.ts", font=font(19, "bold"), fill=INDIGO_DARK)
    draw.text(
        (100, 1044),
        "In-memory globalThis store seeded with NWUKano records:\n5 Departments · 4 Student Clubs · 5 Role Accounts · 6 Active Notices\nSupports live CRUD, search, filtering, and archiving offline.",
        font=font(16, "reg"), fill=MUTED, spacing=8,
    )

    l4_right = (925, 985, 1730, 1175)
    draw_rbox(draw, l4_right, radius=18, fill=SURFACE_ALT, outline=BORDER_DARK, width=3)
    draw.text((955, 1004), "PRODUCTION SCHEMA — Prisma ORM 6.19 + PostgreSQL", font=font(19, "bold"), fill=INK)
    draw.text(
        (955, 1044),
        "prisma/schema.prisma & src/lib/prisma.ts (DATABASE_URL):\nNormalised User, Department, Club, and Notice tables with\nindexes on email, role, category, expiryDate, and archived.",
        font=font(16, "reg"), fill=MUTED, spacing=8,
    )

    img.save(OUT_DIR / "figure-4-1.png", dpi=(300, 300))


def main() -> None:
    generators = [
        ("figure-3-1.png", make_figure_3_1),
        ("figure-3-2.png", make_figure_3_2),
        ("figure-3-3.png", make_figure_3_3),
        ("figure-3-4.png", make_figure_3_4),
        ("figure-3-5.png", make_figure_3_5),
        ("figure-3-6.png", make_figure_3_6),
        ("figure-4-1.png", make_figure_4_1),
    ]
    for filename, fn in generators:
        fn()
        path = OUT_DIR / filename
        with Image.open(path) as im:
            print(f"Generated {path.relative_to(ROOT)} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    main()
