import { Plus, Trash2, Video, Trophy } from "lucide-react";
import { NavLink } from "react-router";
import AppLayout from "../components/layout/AppLayout";
import Icon from "../components/ui/Icon";

const adminOptions = [
  {
    title: "Create Problem",
    description: "Add a new coding problem",
    icon: Plus,
    route: "/admin/create",
    color: "text-primary",
  },
  {
    title: "Delete Problem",
    description: "Remove problems from the platform",
    icon: Trash2,
    route: "/admin/delete",
    color: "text-error",
  },
  {
    title: "Solution Videos",
    description: "Upload and manage editorial videos",
    icon: Video,
    route: "/admin/video",
    color: "text-secondary",
  },
  {
    title: "Create Contest",
    description: "Schedule contests with platform problems",
    icon: Trophy,
    route: "/admin/contest",
    color: "text-tertiary",
  },
];

export default function Admin() {
  return (
    <AppLayout>
      <div className="mb-8 flex items-center gap-2">
        <NavLink to="/problems" className="text-on-surface-variant hover:text-primary">
          <Icon name="arrow_back" size={20} />
        </NavLink>
        <h1 className="text-headline-xl text-on-surface">Admin Panel</h1>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {adminOptions.map((opt) => {
          const IconComp = opt.icon;
          return (
            <NavLink
              key={opt.route}
              to={opt.route}
              className="rounded-xl border border-outline-variant bg-surface-container p-6 hover:border-primary/50 transition-colors group"
            >
              <div className={`mb-4 inline-flex rounded-lg bg-surface-container-high p-3 ${opt.color}`}>
                <IconComp size={28} />
              </div>
              <h2 className="text-headline-md text-on-surface group-hover:text-primary">{opt.title}</h2>
              <p className="mt-1 text-body-md text-on-surface-variant">{opt.description}</p>
            </NavLink>
          );
        })}
      </div>
    </AppLayout>
  );
}
