import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../context/AuthContext';
import { Sprout, FlaskConical, Store, MessageCircle, ShoppingCart, BarChart3, Clock, ArrowRight, TrendingUp, Bug, Cloud, Droplets, Wind, Thermometer, Sun, CloudRain, CloudSnow, CloudLightning, CloudFog } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CHART_COLORS = ['#2D6A4F', '#E07A5F', '#40916C', '#F4A261', '#264653', '#E76F51'];

function WeatherIcon({ code, className }) {
  if (!code && code !== 0) return <Sun className={className} />;
  if (code === 0 || code === 1) return <Sun className={className} />;
  if (code <= 3) return <Cloud className={className} />;
  if (code <= 48) return <CloudFog className={className} />;
  if (code <= 67 || (code >= 80 && code <= 82)) return <CloudRain className={className} />;
  if (code <= 77) return <CloudSnow className={className} />;
  return <CloudLightning className={className} />;
}

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [weather, setWeather] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weatherCity, setWeatherCity] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes, chartsRes] = await Promise.all([
          apiClient.get('/api/dashboard/stats'),
          apiClient.get('/api/dashboard/activity'),
          apiClient.get('/api/dashboard/charts'),
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data);
        setCharts(chartsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    fetchWeather();
  }, []);

  const fetchWeather = async (city) => {
    try {
      const params = city ? { city } : {};
      const { data } = await apiClient.get('/api/weather', { params });
      setWeather(data);
    } catch (err) {
      console.error('Weather fetch error:', err);
    }
  };

  const handleWeatherSearch = (e) => {
    e.preventDefault();
    if (weatherCity.trim()) fetchWeather(weatherCity.trim());
  };

  const quickActions = [
    { to: '/crop-recommendation', icon: Sprout, label: 'Crop Advice', desc: 'AI-powered crop suggestions', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { to: '/fertilizer-recommendation', icon: FlaskConical, label: 'Fertilizer Guide', desc: 'Optimize soil nutrients', color: 'bg-amber-50 text-amber-600 border-amber-100' },
    { to: '/disease-detection', icon: Bug, label: 'Disease Scanner', desc: 'AI crop disease detection', color: 'bg-rose-50 text-rose-600 border-rose-100' },
    { to: '/marketplace', icon: Store, label: 'Marketplace', desc: 'Buy & sell products', color: 'bg-blue-50 text-blue-600 border-blue-100' },
    { to: '/chat', icon: MessageCircle, label: 'AI Assistant', desc: 'Chat with farm expert', color: 'bg-violet-50 text-violet-600 border-violet-100' },
  ];

  const statCards = stats ? [
    { label: 'My Products', value: stats.total_products, icon: Store, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Orders', value: stats.total_orders, icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Recommendations', value: stats.total_recommendations, icon: BarChart3, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Chat Messages', value: stats.total_chats, icon: MessageCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
  ] : [];

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center pt-16">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background pt-20 pb-12 px-6 md:px-12" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2624]" data-testid="dashboard-greeting">
            Welcome back, {user?.name || 'Farmer'}
          </h1>
          <p className="mt-1 text-[#5C6B68] font-medium">Here's what's happening on your farm today.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} data-testid={`stat-${s.label.toLowerCase().replace(' ', '-')}`}
              className="p-5 rounded-2xl bg-white border border-border hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
                </div>
                <TrendingUp className="w-4 h-4 text-success" />
              </div>
              <p className="font-heading text-2xl font-bold text-[#1B2624]">{s.value}</p>
              <p className="text-xs text-[#5C6B68] font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Weather + Quick Actions Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Weather Widget */}
          <div className="lg:col-span-1 bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] rounded-2xl p-6 text-white relative overflow-hidden" data-testid="weather-widget">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative z-10">
              <form onSubmit={handleWeatherSearch} className="flex gap-2 mb-4">
                <input type="text" value={weatherCity} onChange={e => setWeatherCity(e.target.value)}
                  data-testid="weather-city-input"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-xs font-medium placeholder:text-white/50 focus:outline-none focus:border-white/40"
                  placeholder="Enter city name..." />
                <button type="submit" data-testid="weather-search-btn"
                  className="px-3 py-1.5 rounded-lg bg-white/15 text-xs font-semibold hover:bg-white/25 transition-colors">Go</button>
              </form>

              {weather ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-white/70 text-xs font-medium mb-1">{weather.city}</p>
                      <p className="font-heading text-4xl font-black">{weather.current?.temperature}°C</p>
                      <p className="text-white/70 text-xs mt-0.5">Feels like {weather.current?.feels_like}°C</p>
                    </div>
                    <div className="text-right">
                      <WeatherIcon code={null} className="w-12 h-12 text-white/60 mb-1" />
                      <p className="text-xs text-white/80 font-medium">{weather.current?.description}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/10">
                      <Droplets className="w-3.5 h-3.5 mx-auto mb-1 text-white/60" />
                      <p className="text-[10px] text-white/60">Humidity</p>
                      <p className="text-xs font-bold">{weather.current?.humidity}%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/10">
                      <Wind className="w-3.5 h-3.5 mx-auto mb-1 text-white/60" />
                      <p className="text-[10px] text-white/60">Wind</p>
                      <p className="text-xs font-bold">{weather.current?.wind_speed} km/h</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/10">
                      <CloudRain className="w-3.5 h-3.5 mx-auto mb-1 text-white/60" />
                      <p className="text-[10px] text-white/60">Rain</p>
                      <p className="text-xs font-bold">{weather.current?.precipitation} mm</p>
                    </div>
                  </div>
                  {/* 7-day mini forecast */}
                  <div className="flex gap-1.5 overflow-x-auto">
                    {weather.forecast?.slice(0, 7).map((d, i) => (
                      <div key={i} className="flex-shrink-0 text-center p-1.5 rounded-lg bg-white/5 min-w-[44px]">
                        <p className="text-[9px] text-white/50 font-medium">{dayNames[new Date(d.date).getDay()]}</p>
                        <p className="text-[10px] font-bold mt-0.5">{Math.round(d.temp_max)}°</p>
                        <p className="text-[9px] text-white/40">{Math.round(d.temp_min)}°</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-6">
                  <Cloud className="w-10 h-10 text-white/30 mx-auto mb-2" />
                  <p className="text-xs text-white/50">Loading weather data...</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-lg font-semibold text-[#1B2624] mb-3">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {quickActions.map((a, i) => (
                <Link key={i} to={a.to} data-testid={`quick-action-${a.label.toLowerCase().replace(' ', '-')}`}
                  className={`group flex items-start gap-3 p-4 rounded-2xl border ${a.color} hover:-translate-y-0.5 hover:shadow-md transition-all duration-300`}>
                  <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0">
                    <a.icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-heading font-semibold text-sm text-[#1B2624]">{a.label}</p>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5C6B68] group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-[#5C6B68] mt-0.5">{a.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Charts Row */}
        {charts && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Recommendation Trends */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-border p-6" data-testid="recommendation-trends-chart">
              <h3 className="font-heading text-base font-semibold text-[#1B2624] mb-4">Recommendation Trends</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={charts.recommendation_trends}>
                  <defs>
                    <linearGradient id="colorCrop" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFert" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E07A5F" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E07A5F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5C6B68' }} tickFormatter={v => v?.slice(5)} />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6B68' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="crop" name="Crop" stroke="#2D6A4F" fillOpacity={1} fill="url(#colorCrop)" strokeWidth={2} />
                  <Area type="monotone" dataKey="fertilizer" name="Fertilizer" stroke="#E07A5F" fillOpacity={1} fill="url(#colorFert)" strokeWidth={2} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Product Categories */}
            <div className="bg-white rounded-2xl border border-border p-6" data-testid="category-distribution-chart">
              <h3 className="font-heading text-base font-semibold text-[#1B2624] mb-4">Product Categories</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={charts.category_distribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {charts.category_distribution.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Activity Breakdown Chart + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Breakdown */}
          {charts && (
            <div className="bg-white rounded-2xl border border-border p-6" data-testid="activity-breakdown-chart">
              <h3 className="font-heading text-base font-semibold text-[#1B2624] mb-4">Monthly Activity</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={charts.activity_breakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#5C6B68' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#5C6B68' }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {charts.activity_breakdown.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-base font-semibold text-[#1B2624] mb-3">Recent Activity</h2>
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              {activity.length === 0 ? (
                <div className="p-8 text-center" data-testid="no-activity">
                  <Clock className="w-10 h-10 text-[#5C6B68]/40 mx-auto mb-3" />
                  <p className="text-[#5C6B68] font-medium text-sm">No recent activity yet. Start exploring!</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {activity.map((a, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 hover:bg-background/50 transition-colors" data-testid={`activity-${i}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        a.type.includes('crop') ? 'bg-emerald-50 text-emerald-600' :
                        a.type.includes('fertilizer') ? 'bg-amber-50 text-amber-600' :
                        a.type === 'chat' ? 'bg-rose-50 text-rose-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {a.type.includes('crop') ? <Sprout className="w-4 h-4" /> :
                         a.type.includes('fertilizer') ? <FlaskConical className="w-4 h-4" /> :
                         a.type === 'chat' ? <MessageCircle className="w-4 h-4" /> :
                         <ShoppingCart className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1B2624] capitalize">{a.type.replace('_', ' ')}</p>
                        <p className="text-xs text-[#5C6B68] truncate">
                          {a.type === 'chat' ? a.data?.message : a.type === 'order' ? `${a.data?.product_name} - Rs ${a.data?.amount}` : JSON.stringify(a.data).slice(0, 80)}
                        </p>
                      </div>
                      <span className="text-xs text-[#5C6B68] flex-shrink-0">{new Date(a.created_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
