import { Building2 } from 'lucide-react';

export function BrandLogo({ dark = false, collapsed = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
        <Building2 className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="leading-tight">
          <p className={`text-base font-bold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>
            Civic<span className="text-brand-500">Pulse</span>
          </p>
          <p className={`text-[10px] font-medium uppercase tracking-wider ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Smart City OS
          </p>
        </div>
      )}
    </div>
  );
}
