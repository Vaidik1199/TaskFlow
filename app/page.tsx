"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  LogOut,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  Circle,
  Loader2,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ListTodo,
  Menu,
  RefreshCw,
} from "lucide-react";

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: "active" | "completed" | "on_hold" | string;
  created_by?: string | null;
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "pending" | "in_progress" | "completed" | string;
  due_date: string | null;
  project_id: string;
  assigned_to: string | null;
  created_by?: string | null;
};

type TeamMember = {
  id: string;
  full_name: string;
  role: string;
};

type Page = "dashboard" | "projects" | "tasks" | "team";
type ProjectForm = { name: string; description: string; status: string };
type TaskForm = {
  title: string;
  description: string;
  project_id: string;
  assigned_to: string;
  due_date: string;
  status: string;
};

const emptyProjectForm: ProjectForm = { name: "", description: "", status: "active" };
const emptyTaskForm: TaskForm = {
  title: "",
  description: "",
  project_id: "",
  assigned_to: "",
  due_date: "",
  status: "pending",
};

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "tasks", label: "My Tasks", icon: CheckSquare },
  { id: "team", label: "Team", icon: Users },
];

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<TeamMember | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [page, setPage] = useState<Page>("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProjectForm);
  const [taskForm, setTaskForm] = useState<TaskForm>(emptyTaskForm);

  const canManage = profile?.role === "admin" || profile?.role === "manager";

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      if (data.session) await loadData(data.session.user.id);
      else setLoading(false);
    }

    initialize();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        setLoading(true);
        window.setTimeout(() => loadData(newSession.user.id), 0);
      } else {
        setProfile(null);
        setProjects([]);
        setTasks([]);
        setTeamMembers([]);
        setPage("dashboard");
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function loadData(userId: string) {
    const [profileResult, projectResult, taskResult, memberResult] = await Promise.all([
      supabase.from("profiles").select("id, full_name, role").eq("id", userId).single(),
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, full_name, role").order("full_name"),
    ]);

    if (profileResult.error) {
      console.error("Profile loading error:", profileResult.error.message);
      setMessage(`Could not load your profile: ${profileResult.error.message}`);
    } else {
      setProfile(profileResult.data);
    }
    if (projectResult.error) setMessage(`Projects: ${projectResult.error.message}`);
    if (taskResult.error) setMessage(`Tasks: ${taskResult.error.message}`);
    setProjects(projectResult.data || []);
    setTasks(taskResult.data || []);
    setTeamMembers(memberResult.data || []);
    setLoading(false);
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
      : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      setMessage(result.error.message);
      setLoading(false);
    } else if (authMode === "signup" && !result.data.session) {
      setMessage("Registration successful. Check your email to confirm your account.");
      setLoading(false);
    }
  }

  function openCreateProject() {
    setEditingProject(null);
    setProjectForm(emptyProjectForm);
    setProjectModalOpen(true);
  }

  function openEditProject(project: Project) {
    setEditingProject(project);
    setProjectForm({ name: project.name, description: project.description || "", status: project.status });
    setProjectModalOpen(true);
  }

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage || !session) return;
    setSaving(true);
    const payload = {
      name: projectForm.name.trim(),
      description: projectForm.description.trim() || null,
      status: projectForm.status,
    };
    const result = editingProject
      ? await supabase.from("projects").update(payload).eq("id", editingProject.id)
      : await supabase.from("projects").insert({ ...payload, created_by: session.user.id });
    setSaving(false);
    if (result.error) return setMessage(`Project could not be saved: ${result.error.message}`);
    setProjectModalOpen(false);
    setEditingProject(null);
    setProjectForm(emptyProjectForm);
    setMessage(editingProject ? "Project updated successfully." : "Project created successfully.");
    await loadData(session.user.id);
  }

  async function deleteProject(projectId: string) {
    if (!canManage || !session) return;
    if (!window.confirm("Delete this project? Its related tasks will also be deleted.")) return;
    const { error } = await supabase.from("projects").delete().eq("id", projectId);
    if (error) return setMessage(`Project could not be deleted: ${error.message}`);
    setMessage("Project deleted successfully.");
    await loadData(session.user.id);
  }

  function openCreateTask() {
    setEditingTask(null);
    setTaskForm({ ...emptyTaskForm, project_id: projects[0]?.id || "" });
    setTaskModalOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      project_id: task.project_id,
      assigned_to: task.assigned_to || "",
      due_date: task.due_date || "",
      status: task.status,
    });
    setTaskModalOpen(true);
  }

  async function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage || !session) return;
    setSaving(true);
    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim() || null,
      project_id: taskForm.project_id,
      assigned_to: taskForm.assigned_to || null,
      due_date: taskForm.due_date || null,
      status: taskForm.status,
    };
    const result = editingTask
      ? await supabase.from("tasks").update(payload).eq("id", editingTask.id)
      : await supabase.from("tasks").insert({ ...payload, created_by: session.user.id });
    setSaving(false);
    if (result.error) return setMessage(`Task could not be saved: ${result.error.message}`);
    setTaskModalOpen(false);
    setEditingTask(null);
    setTaskForm(emptyTaskForm);
    setMessage(editingTask ? "Task updated successfully." : "Task created successfully.");
    await loadData(session.user.id);
  }

  async function updateTaskStatus(taskId: string, status: string) {
    if (!session) return;
    const { error } = await supabase.from("tasks").update({ status }).eq("id", taskId);
    if (error) return setMessage(`Status could not be updated: ${error.message}`);
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, status } : task));
    setMessage("Task status updated.");
  }

  async function deleteTask(task: Task) {
    if (!canManage || !session) return;
    if (!window.confirm(`Delete the task “${task.title}”? This cannot be undone.`)) return;
    const { error } = await supabase.from("tasks").delete().eq("id", task.id);
    if (error) return setMessage(`Task could not be deleted: ${error.message}`);
    setMessage("Task deleted successfully.");
    await loadData(session.user.id);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  const myTasks = useMemo(
    () => tasks.filter((task) => task.assigned_to === session?.user?.id),
    [tasks, session],
  );
  const visibleTasks = page === "tasks" && !canManage ? myTasks : tasks;
  const filteredTasks = visibleTasks.filter((task) => {
    const query = search.toLowerCase().trim();
    const projectName = projects.find((project) => project.id === task.project_id)?.name || "";
    const matchesSearch = !query || task.title.toLowerCase().includes(query) || projectName.toLowerCase().includes(query);
    const matchesFilter = filter === "all" || task.status === filter;
    return matchesSearch && matchesFilter;
  });

  const completed = tasks.filter((task) => task.status === "completed").length;
  const inProgress = tasks.filter((task) => task.status === "in_progress").length;
  const pending = tasks.filter((task) => task.status === "pending").length;

  function navigate(nextPage: Page) {
    setPage(nextPage);
    setSearch("");
    setFilter("all");
    setMobileNavOpen(false);
    setMessage("");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-black/30">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold shadow-lg shadow-indigo-950">T</div>
            <h1 className="text-3xl font-bold tracking-tight">TaskFlow</h1>
            <p className="mt-2 text-sm text-slate-400">Manage projects. Organize work. Get things done.</p>
          </div>
          <h2 className="mb-5 text-xl font-semibold">{authMode === "login" ? "Welcome back" : "Create your account"}</h2>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === "signup" && (
              <input required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 outline-none transition focus:border-indigo-500" />
            )}
            <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 outline-none transition focus:border-indigo-500" />
            <input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password (minimum 6 characters)" className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 outline-none transition focus:border-indigo-500" />
            {message && <p className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">{message}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-indigo-600 p-3.5 font-semibold transition hover:bg-indigo-500 disabled:opacity-60">{authMode === "login" ? "Sign In" : "Register"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {authMode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setMessage(""); }} className="font-semibold text-indigo-400 hover:text-indigo-300">{authMode === "login" ? "Register" : "Sign in"}</button>
          </p>
        </div>
      </main>
    );
  }

  const pageTitle = navItems.find((item) => item.id === page)?.label || "Dashboard";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800 bg-slate-900/95 p-6 md:flex">
        <button onClick={() => navigate("dashboard")} className="mb-12 text-left text-2xl font-bold tracking-tight">Task<span className="text-indigo-400">Flow</span></button>
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button key={item.id} onClick={() => navigate(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/40" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
                <Icon size={18} /> {item.label}
                {item.id === "tasks" && <span className="ml-auto rounded-full bg-slate-800 px-2 py-0.5 text-xs">{canManage ? tasks.length : myTasks.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 font-semibold text-indigo-300">{(profile?.full_name || session.user.email || "U").charAt(0).toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate text-sm font-medium">{profile?.full_name || "User"}</p><p className="text-xs capitalize text-slate-500">{profile?.role || "member"}</p></div>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <section className="min-h-screen px-4 py-5 sm:px-6 md:ml-64 md:px-10 md:py-9">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="rounded-xl border border-slate-800 p-2 text-slate-300 md:hidden" aria-label="Toggle navigation"><Menu size={20} /></button>
            <div><p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">TaskFlow / Workspace</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{pageTitle}</h1><p className="mt-1 text-sm text-slate-400">Welcome back, {profile?.full_name || session.user.email}</p></div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium capitalize text-indigo-300">{profile?.role || "member"}</span>
            <button onClick={() => loadData(session.user.id)} className="rounded-xl border border-slate-800 p-2.5 text-slate-400 transition hover:bg-slate-800 hover:text-white" title="Refresh data"><RefreshCw size={17} /></button>
            <button onClick={logout} className="rounded-xl border border-slate-800 p-2.5 text-slate-400 transition hover:bg-slate-800 hover:text-white md:hidden" title="Sign out"><LogOut size={17} /></button>
          </div>
        </header>

        {mobileNavOpen && <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-3 md:hidden">{navItems.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => navigate(item.id)} className={`flex items-center gap-2 rounded-xl px-3 py-3 text-sm ${page === item.id ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"}`}><Icon size={17} />{item.label}</button>; })}</div>}

        {message && <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-200"><span>{message}</span><button onClick={() => setMessage("")} className="text-slate-500 hover:text-white" aria-label="Dismiss message"><X size={16} /></button></div>}

        {page === "dashboard" && (
          <>
            <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total Projects", value: projects.length, icon: FolderKanban, tint: "text-indigo-300", bg: "bg-indigo-500/10" },
                { label: "Total Tasks", value: tasks.length, icon: ListTodo, tint: "text-sky-300", bg: "bg-sky-500/10" },
                { label: "In Progress", value: inProgress, icon: Clock, tint: "text-amber-300", bg: "bg-amber-500/10" },
                { label: "Completed", value: completed, icon: CheckCircle2, tint: "text-emerald-300", bg: "bg-emerald-500/10" },
              ].map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-400">{item.label}</span><span className={`rounded-xl p-2.5 ${item.bg} ${item.tint}`}><Icon size={19} /></span></div><p className="mt-4 text-3xl font-bold">{item.value}</p></div>; })}
            </div>
            <div className="mb-7 grid gap-6 xl:grid-cols-3">
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 xl:col-span-2">
                <div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Task overview</h2><p className="mt-1 text-sm text-slate-500">Current distribution across your workspace</p></div><CheckSquare className="text-indigo-400" /></div>
                <div className="grid grid-cols-3 gap-3">{[{ label: "Pending", value: pending, color: "text-slate-200" }, { label: "In progress", value: inProgress, color: "text-amber-300" }, { label: "Completed", value: completed, color: "text-emerald-300" }].map((item) => <div key={item.label} className="rounded-xl bg-slate-950 p-4"><p className="text-xs text-slate-500">{item.label}</p><p className={`mt-2 text-2xl font-bold ${item.color}`}>{item.value}</p></div>)}</div>
              </section>
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="font-semibold">Quick actions</h2><p className="mt-1 text-sm text-slate-500">Shortcuts to common work</p>{canManage ? <><button onClick={openCreateProject} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 p-3 text-sm font-semibold transition hover:bg-indigo-500"><Plus size={17} /> New project</button><button onClick={openCreateTask} disabled={projects.length === 0} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 p-3 text-sm font-medium transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"><Plus size={17} /> New task</button></> : <p className="mt-5 rounded-xl bg-slate-950 p-4 text-sm text-slate-400">Your assigned tasks are available in My Tasks. Ask a manager to create or assign work.</p>}</section>
            </div>
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Recent tasks</h2><p className="mt-1 text-sm text-slate-500">Latest activity in your workspace</p></div><button onClick={() => navigate("tasks")} className="text-sm font-medium text-indigo-400 hover:text-indigo-300">View all</button></div><TaskList tasks={tasks.slice(0, 5)} projects={projects} teamMembers={teamMembers} canManage={!!canManage} onEdit={openEditTask} onDelete={deleteTask} onStatusChange={updateTaskStatus} /></section>
          </>
        )}

        {page === "projects" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">All projects</h2><p className="mt-1 text-sm text-slate-500">Browse and manage workspace projects</p></div>{canManage && <button onClick={openCreateProject} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500"><Plus size={16} /> New project</button>}</div>
            {projects.length === 0 ? <EmptyState title="No projects yet" detail="Create a project to start organizing work." /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.map((project) => <article key={project.id} className="rounded-xl border border-slate-800 bg-slate-950 p-5 transition hover:border-slate-700"><div className="flex items-start justify-between gap-3"><span className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-300"><FolderKanban size={19} /></span><span className={`rounded-full px-2.5 py-1 text-xs capitalize ${project.status === "completed" ? "bg-emerald-500/10 text-emerald-300" : project.status === "on_hold" ? "bg-amber-500/10 text-amber-300" : "bg-indigo-500/10 text-indigo-300"}`}>{project.status.replace("_", " ")}</span></div><h3 className="mt-4 font-semibold">{project.name}</h3><p className="mt-1 min-h-10 text-sm leading-6 text-slate-400">{project.description || "No description provided."}</p><div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4"><span className="text-xs text-slate-500">{tasks.filter((task) => task.project_id === project.id).length} tasks</span>{canManage && <div className="flex gap-2"><button onClick={() => openEditProject(project)} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"><Pencil size={13} /> Edit</button><button onClick={() => deleteProject(project.id)} className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-500/10"><Trash2 size={13} /> Delete</button></div>}</div></article>)}</div>}
          </section>
        )}

        {page === "tasks" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">{canManage ? "All tasks" : "Tasks assigned to me"}</h2><p className="mt-1 text-sm text-slate-500">Search, filter and update task progress</p></div>{canManage && <button onClick={openCreateTask} disabled={projects.length === 0} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-40"><Plus size={16} /> New task</button>}</div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row"><div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3"><Search size={16} className="text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks or projects..." className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-600" /></div><select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm outline-none"><option value="all">All statuses</option><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div>
            <TaskList tasks={filteredTasks} projects={projects} teamMembers={teamMembers} canManage={!!canManage} onEdit={openEditTask} onDelete={deleteTask} onStatusChange={updateTaskStatus} />
          </section>
        )}

        {page === "team" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"><div className="mb-6"><h2 className="font-semibold">Team members</h2><p className="mt-1 text-sm text-slate-500">People registered in this TaskFlow workspace</p></div>{teamMembers.length === 0 ? <EmptyState title="No team members available" detail="Team profiles may be hidden by your current role permissions." /> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{teamMembers.map((member) => <article key={member.id} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 font-semibold text-indigo-300">{(member.full_name || "U").charAt(0).toUpperCase()}</div><div className="min-w-0"><p className="truncate font-medium">{member.full_name || "User"}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{member.role}</p></div><span className="ml-auto rounded-full bg-slate-800 px-2.5 py-1 text-[11px] text-slate-400">{tasks.filter((task) => task.assigned_to === member.id).length} tasks</span></article>)}</div>}</section>
        )}
      </section>

      {projectModalOpen && <Modal title={editingProject ? "Edit project" : "Create project"} onClose={() => setProjectModalOpen(false)}><form onSubmit={saveProject} className="space-y-4"><Field label="Project name"><input required maxLength={100} value={projectForm.name} onChange={(event) => setProjectForm({ ...projectForm, name: event.target.value })} placeholder="e.g. Website redesign" className={fieldClass} /></Field><Field label="Description"><textarea rows={3} maxLength={1000} value={projectForm.description} onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })} placeholder="What is this project about?" className={`${fieldClass} resize-none`} /></Field>{editingProject && <Field label="Project status"><select value={projectForm.status} onChange={(event) => setProjectForm({ ...projectForm, status: event.target.value })} className={fieldClass}><option value="active">Active</option><option value="completed">Completed</option><option value="on_hold">On hold</option></select></Field>}<ModalActions onCancel={() => setProjectModalOpen(false)} saving={saving} submitLabel={editingProject ? "Save changes" : "Create project"} /></form></Modal>}

      {taskModalOpen && <Modal title={editingTask ? "Edit task" : "Create task"} onClose={() => setTaskModalOpen(false)}><form onSubmit={saveTask} className="space-y-4"><Field label="Task title"><input required maxLength={150} value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} placeholder="What needs to be done?" className={fieldClass} /></Field><Field label="Description"><textarea rows={3} maxLength={1500} value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} placeholder="Add task details..." className={`${fieldClass} resize-none`} /></Field><Field label="Project"><select required value={taskForm.project_id} onChange={(event) => setTaskForm({ ...taskForm, project_id: event.target.value })} className={fieldClass}><option value="">Select a project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></Field><Field label="Assign to"><select value={taskForm.assigned_to} onChange={(event) => setTaskForm({ ...taskForm, assigned_to: event.target.value })} className={fieldClass}><option value="">Unassigned</option>{teamMembers.map((member) => <option key={member.id} value={member.id}>{member.full_name} ({member.role})</option>)}</select></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Due date"><input type="date" value={taskForm.due_date} onChange={(event) => setTaskForm({ ...taskForm, due_date: event.target.value })} className={fieldClass} /></Field>{editingTask && <Field label="Status"><select value={taskForm.status} onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })} className={fieldClass}><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></Field>}</div><ModalActions onCancel={() => setTaskModalOpen(false)} saving={saving} submitLabel={editingTask ? "Save changes" : "Create task"} /></form></Modal>}
    </main>
  );
}

const fieldClass = "w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-indigo-500";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-2"><span className="text-sm font-medium text-slate-300">{label}</span>{children}</label>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"><div className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"><div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Close dialog"><X size={18} /></button></div>{children}</div></div>;
}

function ModalActions({ onCancel, saving, submitLabel }: { onCancel: () => void; saving: boolean; submitLabel: string }) {
  return <div className="flex gap-3 border-t border-slate-800 pt-4"><button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800">Cancel</button><button disabled={saving} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">{saving ? "Saving..." : submitLabel}</button></div>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="rounded-xl border border-dashed border-slate-800 px-5 py-12 text-center"><FolderKanban className="mx-auto mb-3 text-slate-600" size={28} /><p className="font-medium text-slate-300">{title}</p><p className="mt-1 text-sm text-slate-500">{detail}</p></div>;
}

function TaskList({
  tasks,
  projects,
  teamMembers,
  canManage,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  tasks: Task[];
  projects: Project[];
  teamMembers: TeamMember[];
  canManage: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (taskId: string, status: string) => void;
}) {
  if (tasks.length === 0) return <div className="py-12 text-center"><ListTodo className="mx-auto mb-3 text-slate-600" size={28} /><p className="font-medium text-slate-300">No tasks found</p><p className="mt-1 text-sm text-slate-500">Try changing your search or status filter.</p></div>;

  return <div className="space-y-3">{tasks.map((task) => {
    const projectName = projects.find((project) => project.id === task.project_id)?.name || "Project";
    const assignee = teamMembers.find((member) => member.id === task.assigned_to)?.full_name || "Unassigned";
    return <article key={task.id} className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className={`mt-0.5 rounded-lg p-2 ${task.status === "completed" ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>{task.status === "completed" ? <CheckCircle2 size={18} /> : <Circle size={18} />}</span><div className="min-w-0"><h3 className={`font-medium ${task.status === "completed" ? "text-slate-400 line-through" : "text-slate-100"}`}>{task.title}</h3>{task.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description}</p>}<div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><FolderKanban size={12} />{projectName}</span><span className="inline-flex items-center gap-1"><Users size={12} />{assignee}</span>{task.due_date && <span className="inline-flex items-center gap-1"><CalendarDays size={12} />Due {task.due_date}</span>}</div></div></div><div className="flex flex-wrap items-center gap-2 sm:shrink-0"> <select aria-label={`Update status for ${task.title}`} value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value)} className="min-w-32 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs capitalize outline-none focus:border-indigo-500"><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select>{canManage && <><button onClick={() => onEdit(task)} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800"><Pencil size={13} /> Edit</button><button onClick={() => onDelete(task)} className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"><Trash2 size={13} /> Delete</button></>}</div></article>;
  })}</div>;
}
