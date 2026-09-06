import React, { useState } from 'react';
import {
  Smartphone,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  RotateCw,
  Trash2,
  CheckCircle2,
  Apple,
  Radio,
  Plus,
  X,
  Copy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Device, DevicePlatform } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const DevicesView: React.FC = () => {
  const { devices, pingDevice, detachDevice, users } = useApp();
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handlePing = (id: string) => {
    setPingingId(id);
    pingDevice(id);
    setTimeout(() => {
      setPingingId(null);
    }, 1000);
  };

  const onlineCount = devices.filter(d => d.status === 'ONLINE').length;
  const syncingCount = devices.filter(d => d.status === 'SYNCING').length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Parc des Terminaux Mobiles</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Surveillance des smartphones et tablettes de collecte hors-ligne déployés sur le terrain
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center shadow-xs shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Appareils enregistrés</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{devices.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Connectés en ligne</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{onlineCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <RotateCw className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">En synchronisation active</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{syncingCount}</p>
          </div>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border */}
      <div className="w-full">
        <div className="pb-3 flex items-center justify-between">
          <h3 className="font-serif font-bold text-stone-900 text-sm tracking-tight">Terminaux de collecte associés</h3>
          <span className="text-xs font-mono text-stone-500">Total : {devices.length} appareils</span>
        </div>

        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Utilisateur (Enquêteur)</th>
                <th className="py-3 px-4">Device & Modèle</th>
                <th className="py-3 px-4">Plateforme</th>
                <th className="py-3 px-4">Version App</th>
                <th className="py-3 px-4">Batterie</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Dernière synchronisation</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {devices.map(item => {
                const isPinging = pingingId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-serif font-semibold text-stone-900 text-xs sm:text-sm">
                      {item.user_nom}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-stone-400 shrink-0" />
                        <div>
                          <span className="font-medium text-stone-900 text-xs block">
                            {item.device_name}
                          </span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {item.device_id}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-mono font-medium bg-stone-100 text-stone-800 border border-stone-200">
                        {item.platform === 'iOS' ? (
                          <Apple className="w-3.5 h-3.5 text-stone-800" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        )}
                        {item.platform}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs text-stone-600">
                      {item.app_version}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-medium">
                        <Battery
                          className={`w-4 h-4 ${
                            item.battery_level < 20
                              ? 'text-rose-600'
                              : item.battery_level < 50
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        />
                        <span
                          className={
                            item.battery_level < 20
                              ? 'text-rose-700 font-bold'
                              : 'text-stone-700'
                          }
                        >
                          {item.battery_level}%
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {item.status === 'ONLINE' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                          En ligne
                        </span>
                      ) : item.status === 'SYNCING' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-amber-50 text-amber-800 border border-amber-200">
                          <RotateCw className="w-3 h-3 animate-spin text-amber-700" />
                          En synchro
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-stone-100 text-stone-600 border border-stone-200">
                          <WifiOff className="w-3 h-3 text-stone-400" />
                          Hors-ligne
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs font-mono text-stone-500">
                      {item.last_sync}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="inline-flex items-center justify-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ActionMenu
                          id={`device-action-menu-${item.id}`}
                          items={[
                            {
                              label: isPinging ? 'Ping en cours...' : 'Tester la connexion (Ping)',
                              icon: (
                                <Radio
                                  className={`w-4 h-4 ${isPinging ? 'animate-ping text-emerald-600' : ''}`}
                                />
                              ),
                              onClick: () => handlePing(item.id),
                            },
                            {
                              label: 'Copier l’identifiant UUID',
                              icon: <Copy className="w-4 h-4" />,
                              onClick: () => navigator.clipboard.writeText(item.device_id),
                              dividerBefore: true,
                            },
                            {
                              label: 'Détacher cet appareil',
                              icon: <Trash2 className="w-4 h-4" />,
                              onClick: () => {
                                if (
                                  window.confirm(
                                    `Détacher l'appareil ${item.device_name} associé à ${item.user_nom} ?`
                                  )
                                ) {
                                  detachDevice(item.id);
                                }
                              },
                              variant: 'danger' as const,
                              dividerBefore: true,
                            },
                          ]}
                          align="right"
                          label={`Actions pour ${item.device_name}`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
