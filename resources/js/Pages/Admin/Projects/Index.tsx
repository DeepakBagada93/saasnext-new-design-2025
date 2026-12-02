import { Head, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Circle,
    Clock,
    Edit,
    FolderKanban,
    Loader2,
    Plus,
    Trash2,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Progress } from '@/Components/ui/progress';
import { Select } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';

interface Milestone {
    id: number;
    title: string;
    description: string | null;
    status: 'pending' | 'in_progress' | 'completed';
    sort_order: number;
    completed_at: string | null;
}

interface Project {
    id: number;
    title: string;
    type: string | null;
    description: string | null;
    status: string;
    status_label: string;
    completion: number;
    client: string;
    company: string | null;
    start_date: string | null;
    end_date: string | null;
    milestones: Milestone[];
}

interface Option {
    value: string;
    label: string;
}

const milestoneIcon = (status: Milestone['status']) => {
    if (status === 'completed') {
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    }

    return status === 'in_progress' ? (
        <Clock className="h-4 w-4 text-accent" />
    ) : (
        <Circle className="h-4 w-4 text-muted-foreground" />
    );
};

export default function AdminProjectsIndex({
    projects,
    statuses,
    projectStatuses,
}: {
    projects: Project[];
    statuses: Option[];
    projectStatuses: Option[];
}) {
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
    const [open, setOpen] = useState(false);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        title: '',
        description: '',
        status: 'pending' as Milestone['status'],
        sort_order: 0,
    });

    const openCreate = (project: Project) => {
        setActiveProject(project);
        setEditingMilestone(null);
        clearErrors();
        reset();
        setData({
            title: '',
            description: '',
            status: 'pending',
            sort_order: project.milestones.length + 1,
        });
        setOpen(true);
    };

    const openEdit = (project: Project, milestone: Milestone) => {
        setActiveProject(project);
        setEditingMilestone(milestone);
        clearErrors();
        setData({
            title: milestone.title,
            description: milestone.description ?? '',
            status: milestone.status,
            sort_order: milestone.sort_order,
        });
        setOpen(true);
    };

    const closeDialog = () => {
        setOpen(false);
        setActiveProject(null);
        setEditingMilestone(null);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!activeProject) {
            return;
        }

        const options = {
            preserveScroll: true,
            onSuccess: () => closeDialog(),
        };

        if (editingMilestone) {
            patch(`/admin/milestones/${editingMilestone.id}`, options);
        } else {
            post(`/admin/projects/${activeProject.id}/milestones`, options);
        }
    };

    const updateProjectStatus = (project: Project, status: string) => {
        router.patch(
            `/admin/projects/${project.id}/status`,
            { status },
            { preserveScroll: true },
        );
    };

    const removeMilestone = (milestone: Milestone) => {
        if (!window.confirm(`Delete milestone "${milestone.title}"?`)) {
            return;
        }

        router.delete(`/admin/milestones/${milestone.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Project Delivery"
            description="Track client builds and update milestone progress."
        >
            <Head title="Admin Projects" />

            <div className="space-y-6">
                {projects.length === 0 && (
                    <div className="rounded-xl border border-dashed border-white/15 py-16 text-center">
                        <FolderKanban className="mx-auto h-8 w-8 text-muted-foreground" />
                        <p className="mt-3 text-muted-foreground">No client projects yet.</p>
                    </div>
                )}

                {projects.map((project) => (
                    <Card key={project.id} className="border-white/10 bg-white/[0.02]">
                        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle className="font-headline text-lg">{project.title}</CardTitle>
                                    <Badge
                                        variant={
                                            project.status === 'completed'
                                                ? 'success'
                                                : project.status === 'on_hold'
                                                  ? 'destructive'
                                                  : 'default'
                                        }
                                    >
                                        {project.status_label}
                                    </Badge>
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {project.client}
                                    {project.company ? ` · ${project.company}` : ''}
                                    {project.type ? ` · ${project.type}` : ''}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-widest text-muted-foreground">
                                    {project.start_date && (
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDays className="h-3 w-3" /> {project.start_date}
                                            {project.end_date ? ` → ${project.end_date}` : ''}
                                        </span>
                                    )}
                                    <span>{project.milestones.length} milestones</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Select
                                    value={project.status}
                                    onChange={(event) => updateProjectStatus(project, event.target.value)}
                                    className="h-9 w-36"
                                >
                                    {projectStatuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </Select>
                                <Button size="sm" variant="accent" onClick={() => openCreate(project)}>
                                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Milestone
                                </Button>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div>
                                <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    <span>Delivery progress</span>
                                    <span>{project.completion}%</span>
                                </div>
                                <Progress value={project.completion} />
                            </div>

                            <div className="space-y-2">
                                {project.milestones.length === 0 && (
                                    <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-sm text-muted-foreground">
                                        No milestones yet. Add the first one to start tracking delivery.
                                    </p>
                                )}

                                {project.milestones.map((milestone) => (
                                    <div
                                        key={milestone.id}
                                        className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <span className="mt-0.5">{milestoneIcon(milestone.status)}</span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold">{milestone.title}</p>
                                                {milestone.description && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {milestone.description}
                                                    </p>
                                                )}
                                                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                                                    {milestone.status.replace('_', ' ')}
                                                    {milestone.completed_at ? ` · ${milestone.completed_at}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openEdit(project, milestone)}
                                                aria-label="Edit milestone"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => removeMilestone(milestone)}
                                                aria-label="Delete milestone"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Dialog open={open} onOpenChange={(value) => (value ? setOpen(true) : closeDialog())}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{editingMilestone ? 'Edit milestone' : 'New milestone'}</DialogTitle>
                        <DialogDescription>
                            {activeProject ? activeProject.title : ''}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="milestone-title">Title</Label>
                            <Input
                                id="milestone-title"
                                value={data.title}
                                onChange={(event) => setData('title', event.target.value)}
                                placeholder="e.g. Discovery workshop"
                                required
                            />
                            {errors.title && <p className="text-xs text-red-400">{errors.title}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="milestone-description">Description</Label>
                            <Textarea
                                id="milestone-description"
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                rows={3}
                                placeholder="What gets delivered in this milestone?"
                            />
                            {errors.description && (
                                <p className="text-xs text-red-400">{errors.description}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="milestone-status">Status</Label>
                                <Select
                                    id="milestone-status"
                                    value={data.status}
                                    onChange={(event) =>
                                        setData('status', event.target.value as Milestone['status'])
                                    }
                                >
                                    {statuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </Select>
                                {errors.status && (
                                    <p className="text-xs text-red-400">{errors.status}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="milestone-order">Sort order</Label>
                                <Input
                                    id="milestone-order"
                                    type="number"
                                    min={0}
                                    value={data.sort_order}
                                    onChange={(event) => setData('sort_order', Number(event.target.value))}
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="accent" disabled={processing}>
                                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editingMilestone ? 'Save milestone' : 'Add milestone'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
