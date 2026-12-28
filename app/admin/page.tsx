"use client";

import { useEffect, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { Link } from "@/app/components/ui/link";
import {
  DUMMY_CLUBS,
  DUMMY_DEPARTMENTS,
  DUMMY_USERS,
} from "@/src/lib/dummy-data";
import { formatShortDate } from "@/src/lib/date";
import { hardNavigate } from "@/src/lib/utils";
import {
  Shield,
  Users,
  Building2,
  LogOut,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Plus,
} from "lucide-react";

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  departmentId: number | null;
  clubId: number | null;
  createdAt: string;
}

interface Dept {
  id: number;
  name: string;
  code: string;
  createdAt: string;
}
interface Club {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  DEPARTMENT_PUBLISHER: "Dept Publisher",
  CLUB_OFFICER: "Club Officer",
  VIEWER: "Viewer",
};

const ROLE_STYLES: Record<string, string> = {
  ADMIN: "bg-destructive/12 text-destructive border-destructive/25",
  DEPARTMENT_PUBLISHER: "bg-primary/12 text-primary border-primary/25",
  CLUB_OFFICER:
    "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  VIEWER: "bg-secondary text-secondary-foreground border-border",
};

export default function AdminPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("VIEWER");
  const [newDeptId, setNewDeptId] = useState("");
  const [newClubId, setNewClubId] = useState("");

  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");

  const [clubName, setClubName] = useState("");
  const [clubDesc, setClubDesc] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [uRes, dRes, cRes] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/departments", { cache: "no-store" }),
        fetch("/api/clubs", { cache: "no-store" }),
      ]);
      const [uData, dData, cData] = await Promise.all([
        uRes.ok ? uRes.json() : null,
        dRes.ok ? dRes.json() : null,
        cRes.ok ? cRes.json() : null,
      ]);
      setUsers(uData?.users || DUMMY_USERS);
      setDepartments(dData?.departments || DUMMY_DEPARTMENTS);
      setClubs(cData?.clubs || DUMMY_CLUBS);
    } catch {
      setUsers(DUMMY_USERS);
      setDepartments(DUMMY_DEPARTMENTS);
      setClubs(DUMMY_CLUBS);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } finally {
      hardNavigate("/login");
    }
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
          departmentId: newDeptId ? Number(newDeptId) : undefined,
          clubId: newClubId ? Number(newClubId) : undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to create user");
      }
      setNotice(`Added user ${newName}.`);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("VIEWER");
      setNewDeptId("");
      setNewClubId("");
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    }
  }

  async function createDepartment(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: deptName, code: deptCode }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to create department");
      }
      setNotice(`Department ${deptCode.toUpperCase()} created.`);
      setDeptName("");
      setDeptCode("");
      loadData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create department"
      );
    }
  }

  async function createClub(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clubName, description: clubDesc }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to create club");
      }
      setNotice(`Club "${clubName}" created.`);
      setClubName("");
      setClubDesc("");
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create club");
    }
  }

  const deptById = new Map(departments.map((d) => [d.id, d]));
  const clubById = new Map(clubs.map((c) => [c.id, c]));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="surface-glass sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground no-underline hover:no-underline transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Notices</span>
            </Link>
            <span className="text-border">/</span>
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate text-sm font-semibold text-foreground">
                Administration
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              disabled={signingOut}
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                {signingOut ? "Signing out…" : "Sign out"}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Campus administration
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage publisher roles, academic departments, and student clubs.
          </p>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Registered users", value: users.length, icon: Users },
            { label: "Departments", value: departments.length, icon: Building2 },
            { label: "Student clubs", value: clubs.length, icon: Shield },
          ].map((m) => (
            <div
              key={m.label}
              className="flex items-center justify-between rounded-2xl border border-border/80 bg-card px-5 py-4"
            >
              <div>
                <div className="text-xs font-medium text-muted-foreground">
                  {m.label}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-foreground">
                  {loading ? "—" : m.value}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <m.icon className="h-5 w-5" />
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
          {/* Users */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Users & roles</CardTitle>
              <CardDescription>
                Create accounts and review role assignments across campus.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form
                onSubmit={createUser}
                className="rounded-xl border border-border/70 bg-secondary/35 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="newName" className="text-xs">
                      Full name
                    </Label>
                    <Input
                      id="newName"
                      placeholder="Dr. Musa Bello"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="newEmail" className="text-xs">
                      Email address
                    </Label>
                    <Input
                      id="newEmail"
                      type="email"
                      placeholder="name@nwukano.edu.ng"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="newPassword" className="text-xs">
                      Temporary password
                    </Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Min. 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="newRole" className="text-xs">
                      Role
                    </Label>
                    <Select
                      id="newRole"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                    >
                      <option value="VIEWER">Viewer</option>
                      <option value="DEPARTMENT_PUBLISHER">
                        Department Publisher
                      </option>
                      <option value="CLUB_OFFICER">Club Officer</option>
                      <option value="ADMIN">Admin</option>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
                  <div className="space-y-1.5">
                    <Label htmlFor="newDeptId" className="text-xs">
                      Department
                    </Label>
                    <Select
                      id="newDeptId"
                      value={newDeptId}
                      onChange={(e) => setNewDeptId(e.target.value)}
                    >
                      <option value="">None</option>
                      {departments.map((d) => (
                        <option key={d.id} value={String(d.id)}>
                          {d.code} — {d.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="newClubId" className="text-xs">
                      Club
                    </Label>
                    <Select
                      id="newClubId"
                      value={newClubId}
                      onChange={(e) => setNewClubId(e.target.value)}
                    >
                      <option value="">None</option>
                      {clubs.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <Button type="submit" className="w-full">
                    <Plus className="h-4 w-4" />
                    Add user
                  </Button>
                </div>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/80 text-xs text-muted-foreground">
                      <th className="pb-3 pr-4 font-medium">User</th>
                      <th className="pb-3 pr-4 font-medium">Role</th>
                      <th className="pb-3 pr-4 font-medium">Affiliation</th>
                      <th className="pb-3 font-medium text-right">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {users.map((u) => {
                      const dept = u.departmentId
                        ? deptById.get(u.departmentId)
                        : null;
                      const club = u.clubId ? clubById.get(u.clubId) : null;
                      return (
                        <tr
                          key={u.id}
                          className="transition-colors hover:bg-accent/35"
                        >
                          <td className="py-3.5 pr-4">
                            <div className="font-medium text-foreground">
                              {u.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {u.email}
                            </div>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                                ROLE_STYLES[u.role] || ROLE_STYLES.VIEWER
                              }`}
                            >
                              {ROLE_LABELS[u.role] || u.role}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-muted-foreground">
                            {[
                              dept ? `${dept.code}` : null,
                              club ? club.name : null,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </td>
                          <td className="py-3.5 text-right font-mono text-xs tabular-nums text-muted-foreground">
                            {formatShortDate(u.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                    {!loading && users.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Reference data column */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Departments</CardTitle>
                <CardDescription>
                  Academic units allowed to publish timetables and exam notices.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={createDepartment} className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="Department name"
                      className="col-span-2"
                      value={deptName}
                      onChange={(e) => setDeptName(e.target.value)}
                      required
                    />
                    <Input
                      placeholder="Code"
                      value={deptCode}
                      onChange={(e) => setDeptCode(e.target.value)}
                      required
                      maxLength={10}
                      className="font-mono uppercase"
                    />
                  </div>
                  <Button type="submit" size="sm" className="w-full">
                    <Plus className="h-3.5 w-3.5" />
                    Add department
                  </Button>
                </form>

                <div className="divide-y divide-border/60">
                  {departments.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="font-medium text-foreground">
                        {d.name}
                      </span>
                      <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground">
                        {d.code}
                      </span>
                    </div>
                  ))}
                  {!loading && departments.length === 0 && (
                    <p className="py-3 text-xs text-muted-foreground">
                      No departments yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Student clubs</CardTitle>
                <CardDescription>
                  Registered societies publishing campus events.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={createClub} className="space-y-2.5">
                  <Input
                    placeholder="Club name"
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    required
                  />
                  <Input
                    placeholder="Short description (optional)"
                    value={clubDesc}
                    onChange={(e) => setClubDesc(e.target.value)}
                  />
                  <Button type="submit" size="sm" className="w-full">
                    <Plus className="h-3.5 w-3.5" />
                    Add club
                  </Button>
                </form>

                <div className="divide-y divide-border/60">
                  {clubs.map((c) => (
                    <div key={c.id} className="py-2.5">
                      <div className="text-sm font-medium text-foreground">
                        {c.name}
                      </div>
                      {c.description && (
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {c.description}
                        </div>
                      )}
                    </div>
                  ))}
                  {!loading && clubs.length === 0 && (
                    <p className="py-3 text-xs text-muted-foreground">
                      No clubs yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
