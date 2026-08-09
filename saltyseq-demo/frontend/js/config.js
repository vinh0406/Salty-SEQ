/* ── Global namespace ── */
const MS = window.MS = {};

MS.API = 'http://localhost:8000/api';

MS.STATIONS = {
  BT_BaTri:     { name:'Ba Tri',      lat:10.0355, lon:106.6041, dist:22.5 },
  BT_BinhDai:   { name:'Bình Đại',    lat:10.1499, lon:106.7905, dist:8.3  },
  BT_ChauThanh: { name:'Châu Thành',  lat:10.2499, lon:106.4314, dist:38.1 },
  BT_GiongTrom: { name:'Giồng Trôm',  lat:10.1009, lon:106.4736, dist:29.6 },
  BT_ThanhPhu:  { name:'Thạnh Phú',   lat:9.9049,  lon:106.5921, dist:5.2  },
};

MS.FEATURE_GROUPS = {
  geo: {
    icon: 'ti-map-pin',
    label: 'Vị trí trạm',
    fields: [
      { key:'lat',                    label:'Vĩ độ (lat)',              step:.0001 },
      { key:'lon',                    label:'Kinh độ (lon)',            step:.0001 },
      { key:'distance_to_estuary_km', label:'Khoảng cách cửa biển (km)', step:.1    },
    ],
  },
  veg: {
    icon: 'ti-leaf',
    label: 'Thực vật & ảnh vệ tinh',
    fields: [
      { key:'ndvi',           label:'NDVI',             step:.001  },
      { key:'lst',            label:'LST (°C)',         step:.1    },
      { key:'ndvi_gap_days',  label:'NDVI gap days',    step:1     },
      { key:'ndvi_7d_avg',    label:'NDVI 7d avg',      step:.001  },
      { key:'lst_7d_avg',     label:'LST 7d avg',       step:.1    },
      { key:'ndvi_lag_1',     label:'NDVI lag-1d',      step:.001  },
      { key:'ndvi_lag_3',     label:'NDVI lag-3d',      step:.001  },
      { key:'ndvi_lag_7',     label:'NDVI lag-7d',      step:.001  },
      { key:'lst_ndvi_ratio', label:'LST/NDVI ratio',   step:.1    },
      { key:'ndvi_7d_median', label:'NDVI 7d median',   step:.001  },
      { key:'ndvi_tendency',  label:'NDVI tendency',    step:.0001 },
    ],
  },
  sal: {
    icon: 'ti-droplet',
    label: 'Độ mặn',
    fields: [
      { key:'salinity_psu',          label:'Salinity (PSU)',        step:.01  },
      { key:'salinity_7d_avg',       label:'Salinity 7d avg',       step:.01  },
      { key:'salinity_7d_avg_lag1',  label:'Salinity 7d avg lag-1', step:.01  },
      { key:'salinity_precip_ratio', label:'Salinity/precip ratio', step:.001 },
      { key:'salinity_7d_median',    label:'Salinity 7d median',    step:.01  },
      { key:'salinity_tendency',     label:'Salinity tendency',     step:.001 },
    ],
  },
  climate: {
    icon: 'ti-cloud-rain',
    label: 'Khí hậu & mưa',
    fields: [
      { key:'temp_max',                  label:'Nhiệt độ max (°C)',   step:.1  },
      { key:'temp_min',                  label:'Nhiệt độ min (°C)',   step:.1  },
      { key:'temp_mean',                 label:'Nhiệt độ TB (°C)',    step:.1  },
      { key:'precipitation',             label:'Mưa trong ngày (mm)', step:.1  },
      { key:'et0',                       label:'ET0 (mm)',            step:.01 },
      { key:'radiation',                 label:'Bức xạ',              step:.1  },
      { key:'wind_max',                  label:'Gió max',             step:.1  },
      { key:'temp_7d_avg',               label:'Nhiệt độ 7d avg',     step:.1  },
      { key:'precip_7d_sum',             label:'Mưa 7d sum (mm)',     step:.1  },
      { key:'days_without_rain',         label:'Số ngày không mưa',   step:1   },
      { key:'precip_15d_sum',            label:'Mưa 15d sum (mm)',    step:.1  },
      { key:'precip_30d_sum',            label:'Mưa 30d sum (mm)',    step:.1  },
      { key:'heatwave_consecutive_days', label:'Nắng nóng liên tiếp', step:1   },
    ],
  },
  soil: {
    icon: 'ti-plant',
    label: 'Đất & cân bằng nước',
    fields: [
      { key:'soil_moisture_surface',  label:'SM surface (m³/m³)',     step:.001 },
      { key:'soil_moisture_deep',     label:'SM deep (m³/m³)',        step:.001 },
      { key:'soil_temp',              label:'Nhiệt đất (°C)',         step:.1   },
      { key:'soil_moisture_7d_avg',   label:'Soil moisture 7d avg',   step:.001 },
      { key:'moisture_deficit',       label:'Moisture deficit',       step:.001 },
      { key:'moisture_deficit_7d',    label:'Moisture deficit 7d',    step:.001 },
      { key:'soil_moisture_tendency', label:'Soil moisture tendency', step:.001 },
    ],
  },
  time: {
    icon: 'ti-calendar-stats',
    label: 'Thời gian & mùa vụ',
    fields: [
      { key:'day_of_year',   label:'Ngày trong năm', step:1    },
      { key:'month',         label:'Tháng',           step:1    },
      { key:'week',          label:'Tuần trong năm',  step:1    },
      { key:'is_dry_season', label:'Mùa khô (0/1)',   step:1    },
      { key:'month_sin',     label:'Month sin',       step:.001 },
      { key:'month_cos',     label:'Month cos',       step:.001 },
    ],
  },
};

MS.STATE_LABELS = {
  Salt_High:'Mặn cao', Salt_Mid:'Mặn vừa', Salt_Low:'Mặn thấp',
  Soil_Dry:'Đất khô',  Soil_Wet:'Đất ướt',
  Temp_Cool:'Nhiệt mát', Temp_Mild:'Nhiệt vừa', Temp_Hot:'Nhiệt cao',
  Rain_None:'Không mưa', Rain_Light:'Mưa nhẹ', Rain_Heavy:'Mưa lớn',
  Plant_DANGER:'Nguy hiểm', Plant_Warning:'Cảnh báo', Plant_Safe:'An toàn',
};

MS.FEATURE_COLORS = {
  lat:'#7C3AED', lon:'#7C3AED', distance_to_estuary_km:'#8B5CF6',
  ndvi:'#0D9488', ndvi_tendency:'#0D9488', ndvi_lag_1:'#0D9488', ndvi_lag_3:'#0D9488',
  ndvi_lag_7:'#0D9488', ndvi_7d_avg:'#0D9488', ndvi_7d_median:'#0D9488',
  ndvi_gap_days:'#0D9488', lst_ndvi_ratio:'#EA580C', lst:'#EA580C', lst_7d_avg:'#EA580C',
  salinity_psu:'#D97706', salinity_7d_median:'#D97706', salinity_7d_avg:'#D97706',
  salinity_7d_avg_lag1:'#D97706', salinity_precip_ratio:'#D97706', salinity_tendency:'#D97706',
  temp_max:'#1A8898', temp_min:'#1A8898', temp_mean:'#1A8898', temp_7d_avg:'#1A8898',
  precipitation:'#1A8898', precip_7d_sum:'#1A8898', precip_15d_sum:'#1A8898', precip_30d_sum:'#1A8898',
  et0:'#1A8898', radiation:'#1A8898', wind_max:'#1A8898', days_without_rain:'#1A8898',
  heatwave_consecutive_days:'#1A8898',
  soil_moisture_surface:'#7C3AED', soil_moisture_deep:'#7C3AED', soil_moisture_7d_avg:'#7C3AED',
  soil_temp:'#7C3AED', moisture_deficit:'#7C3AED', moisture_deficit_7d:'#7C3AED',
  soil_moisture_tendency:'#7C3AED',
  day_of_year:'#6366F1', month:'#6366F1', week:'#6366F1', is_dry_season:'#6366F1',
  month_sin:'#6366F1', month_cos:'#6366F1',
};

/* ── API helpers ── */
MS.api = {
  get: async (path) => {
    const r = await fetch(`${MS.API}${path}`);
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  },
  post: async (path, body) => {
    const r = await fetch(`${MS.API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  },
  del: async (path) => {
    const r = await fetch(`${MS.API}${path}`, { method: 'DELETE' });
    if (!r.ok) throw new Error(`${r.status}`);
    return r.json();
  },
};

/* ── Design helpers ── */
MS.stressColor = function(rate) {
  if (rate > 0.50) return '#EF4444';
  if (rate > 0.30) return '#F59E0B';
  return '#10B981';
};

MS.stressVar = function(rate) {
  if (rate > 0.50) return 'var(--danger-5)';
  if (rate > 0.30) return 'var(--warn-5)';
  return 'var(--safe-5)';
};

MS.chipStyle = function(state) {
  const map = {
    Plant_DANGER:   { bg:'var(--danger-lt)',  bd:'var(--danger-bd)', tx:'var(--danger-5)' },
    Plant_Warning:  { bg:'var(--warn-lt)',    bd:'var(--warn-bd)',   tx:'var(--warn-5)'   },
    Plant_Safe:     { bg:'var(--safe-lt)',    bd:'var(--safe-bd)',   tx:'var(--safe-5)'   },
    Salt_High:      { bg:'#FFF7ED',           bd:'#FDBA74',          tx:'#EA580C'         },
    Salt_Mid:       { bg:'var(--warn-lt)',    bd:'var(--warn-bd)',   tx:'var(--warn)'     },
    Salt_Low:       { bg:'var(--safe-lt)',    bd:'var(--safe-bd)',   tx:'var(--safe)'     },
    Soil_Dry:       { bg:'#FFF7ED',           bd:'#FDBA74',          tx:'#B45309'         },
    Soil_Wet:       { bg:'var(--teal-lt)',    bd:'var(--teal-bd)',   tx:'var(--teal)'     },
    Temp_Cool:      { bg:'#EFF6FF',           bd:'#BFDBFE',          tx:'#1D4ED8'         },
    Temp_Mild:      { bg:'#ECFDF3',           bd:'#BBF7D0',          tx:'#16A34A'         },
    Temp_Hot:       { bg:'#FFF7ED',           bd:'#FDBA74',          tx:'#EA580C'         },
    Rain_None:      { bg:'#F8FAFC',           bd:'#CBD5F5',          tx:'#64748B'         },
    Rain_Light:     { bg:'#E0F2FE',           bd:'#7DD3FC',          tx:'#0284C7'         },
    Rain_Heavy:     { bg:'#DBEAFE',           bd:'#93C5FD',          tx:'#1D4ED8'         },
  };
  for (const [k,v] of Object.entries(map)) {
    if (state.includes(k)) return v;
  }
  return { bg:'var(--surface-3)', bd:'var(--border-md)', tx:'var(--ink-3)' };
};
