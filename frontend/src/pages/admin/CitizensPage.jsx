import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Search, UserCheck, UserX } from 'lucide-react';
import { citizenApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { ActiveBadge } from '../../components/common/Badges';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';

export function CitizensPage() {
  const [citizens, setCitizens] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0, size: 10 });
  const [loading, setLoading] = useState(true);

  const loadCitizens = useCallback(async () => {
    setLoading(true);
    try {
      const res = await citizenApi.getAll({ search: search || undefined, page, size: 10 });
      setCitizens(res.content || []);
      setMeta({ totalPages: res.totalPages, totalElements: res.totalElements, size: res.size });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load citizens'));
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadCitizens();
  }, [loadCitizens]);

  const toggleActive = async (citizen) => {
    try {
      await citizenApi.update(citizen.id, {
        fullName: citizen.fullName,
        phone: citizen.phone,
        address: citizen.address,
        active: !citizen.active,
      });
      toast.success(`Citizen account ${citizen.active ? 'deactivated' : 'reactivated'}`);
      loadCitizens();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update citizen account'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Citizen Directory"
        description="View registered residents and manage account status."
      />

      <div className="card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading citizens..." />
      ) : citizens.length === 0 ? (
        <EmptyState title="No citizens found" description="No registered citizens match your search." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Resident</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Address</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {citizens.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900">{c.fullName}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">{c.phone || '—'}</td>
                    <td className="px-5 py-4 text-xs text-slate-600">{c.address || '—'}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-4"><ActiveBadge active={c.active} /></td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          c.active
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {c.active ? <><UserX className="h-3.5 w-3.5" /> Deactivate</> : <><UserCheck className="h-3.5 w-3.5" /> Activate</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            totalElements={meta.totalElements}
            size={meta.size}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
