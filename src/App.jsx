import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { ArrowRight, ArrowUpRight, BarChart3, Building2, Check, ChevronLeft, ChevronRight, CircleHelp, Compass, Database, Eye, EyeOff, FileText, Filter, Home, Layers3, LockKeyhole, Mail, Map, MapPin, Menu, Search, SlidersHorizontal, X } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { apiError, getProperties, spatialSearch } from './api'
import SpatialEstateLogo from './SpatialEstateLogo'

const nav = [
  { name: 'Overview', icon: Home }, { name: 'Property Explorer', icon: Building2 }, { name: 'Spatial Search', icon: Map },
  { name: 'Algorithm Benchmark', icon: BarChart3 }, { name: 'Dataset', icon: Database }, { name: 'Research & Methodology', icon: FileText },
]
const blue = ['#347cff', '#38bde7', '#71a7ff', '#8ae3d1']
const money = (value) => {
  const amount = Number(value)
  if (value == null || !Number.isFinite(amount)) return '—'
  if (amount >= 10000000) return `₹${(amount / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}
const fmt = (n) => Number(n || 0).toLocaleString('en-IN')
const loc = (p) => p.city || p.address || 'Location unavailable'

// Mirrors the API's validation so bad input is explained before a request is sent.
function queryError(q, needsLatitude) {
  const isNumber = v => String(v).trim() !== '' && Number.isFinite(Number(v))
  for (const [prefix, label] of needsLatitude ? [['longitude', 'Longitude'], ['latitude', 'Latitude']] : [['longitude', 'Longitude']]) {
    const min = q[`${prefix}_min`], max = q[`${prefix}_max`]
    if (!isNumber(min) || !isNumber(max)) return `${label} min and max must be numbers.`
    if (Number(min) > Number(max)) return `${label} min cannot be greater than max.`
  }
  return ''
}
const priceError = q => String(q.min_price).trim() !== '' && Number.isFinite(Number(q.min_price)) ? '' : 'Enter a minimum price (0 for no floor).'
// The API requires min_price for every algorithm, although R-tree does not filter on it.
const apiQuery = q => q.algorithm === 'rtree' && priceError(q) ? { ...q, min_price: '0' } : q

function App() {
  const [demoMode, setDemoMode] = useState(false)
  return demoMode
    ? <Dashboard onExit={() => setDemoMode(false)} />
    : <LoginPage onExplore={() => setDemoMode(true)} />
}


function LoginPage({ onExplore }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [remember, setRemember] = useState(true)
  const [notice, setNotice] = useState('')

  function submit(event) {
    event.preventDefault()
    onExplore()
  }

  return <main className="login-page">
    <div className="login-atmosphere" aria-hidden="true">
      <span className="login-orb orb-one"/>
      <span className="login-orb orb-two"/>
      <span className="login-grid-glow"/>
    </div>

    <section className="login-story">
      <header className="login-brand">
        <SpatialEstateLogo size={40}/>
      </header>
      <div className="story-copy">
        <div className="login-eyebrow"><i/> SPATIAL RESEARCH PLATFORM</div>
        <h1>Discover space.<br/><em>Understand value.</em></h1>
        <p>
          Intelligent property discovery, grounded in geography.
          Explore the structures that reveal how place and price intersect.
        </p>
      </div>
      <SpatialArtwork/>
      <div className="story-footer">
        <span>HYDERABAD, INDIA</span>
        <span className="footer-rule"/>
        <span>17.3850° N&nbsp;&nbsp; 78.4867° E</span>
      </div>
    </section>

    <section className="login-side">
      <div className="login-panel-wrap">
        <div className="login-panel-light"/>
        <div className="login-panel">
          <div className="panel-index">01 <span>/ ACCESS</span></div>

          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to your SpatialEstate workspace.</p>
          </div>

          <form className="login-form" onSubmit={submit}>
            <label className="login-label" htmlFor="login-email">
              Email address
            </label>

            <div className="login-input-wrap">
              <Mail size={17}/>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@university.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="password-label-row">
              <label className="login-label" htmlFor="login-password">
                Password
              </label>
              <button
                type="button"
                className="login-text-link"
                onClick={() => setNotice('Password recovery is not configured for this research demo.')}
              >
                Forgot password?
              </button>
            </div>

            <div className="login-input-wrap">
              <LockKeyhole size={17}/>
              <input
                id="login-password"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(v => !v)}
              >
                {visible ? <EyeOff size={17}/> : <Eye size={17}/>}
              </button>
            </div>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
              />
              <span className="custom-check"><Check size={12}/></span>
              <span>Remember me</span>
            </label>

            <button type="submit" className="login-submit">
              Sign In <ArrowRight size={17}/>
            </button>

            {notice && <div className="login-notice" role="status">{notice}</div>}
          </form>

          <div className="login-divider"><span/></div>

          <div className="demo-access">
            <span className="demo-orb"><Compass size={16}/></span>
            <div>
              <strong>Just exploring?</strong>
              <p>Open the live research dashboard in demo mode.</p>
            </div>
            <button aria-label="Enter demo workspace" onClick={onExplore}>
              <ArrowRight size={17}/>
            </button>
          </div>

          <div className="login-disclosure">
            <span className="disclosure-dot"/>
            Demo Mode — No authentication required.
          </div>
        </div>
      </div>

      <footer className="login-side-footer">
        <span>© SPATIALESTATE RESEARCH</span>
        <span>PRIVACY&nbsp;&nbsp; · &nbsp;&nbsp;TERMS</span>
      </footer>
    </section>
  </main>
}


function SpatialArtwork() {
  return <div className="spatial-art" aria-hidden="true">
    <div className="art-coordinate coordinate-a">78.4867° E <i/></div><div className="art-coordinate coordinate-b">17.3850° N <i/></div>
    <svg viewBox="0 0 760 460" role="presentation" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="gridStroke" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#276ef0" stopOpacity=".04"/><stop offset=".55" stopColor="#49b9ff" stopOpacity=".35"/><stop offset="1" stopColor="#44d7df" stopOpacity=".05"/></linearGradient><linearGradient id="routeStroke" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#2d6cff" stopOpacity=".12"/><stop offset=".48" stopColor="#59b9ff"/><stop offset="1" stopColor="#63e8df" stopOpacity=".4"/></linearGradient><radialGradient id="pointCore"><stop stopColor="#fff"/><stop offset=".3" stopColor="#85eaff"/><stop offset="1" stopColor="#287bff"/></radialGradient><filter id="pointGlow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g className="terrain-grid" fill="none" stroke="url(#gridStroke)" strokeWidth="1">
        {Array.from({length:13},(_,i)=><path key={`h${i}`} d={`M ${55+i*15} ${70+i*21} C 240 ${50+i*24}, 490 ${90+i*20}, 710 ${48+i*24}`}/>)}
        {Array.from({length:17},(_,i)=><path key={`v${i}`} d={`M ${68+i*38} 72 C ${95+i*33} 165, ${36+i*49} 270, ${95+i*37} 408`}/>)}
      </g>
      <g className="district-lines" fill="none" stroke="#74baff" strokeOpacity=".18" strokeWidth="1"><path d="M121 211 219 163 321 188 419 125 540 151 648 95"/><path d="m160 310 104-57 85 24 94-83 97 30 92-62"/><path d="m203 377 88-51 104 18 78-69 100 20 55-39"/><path d="m219 163-55 147m157-122-27 139m125-202 20 176m101-150 12 150m96-201 15 176"/></g>
      <path className="art-route" d="M136 292 C 215 244, 228 183, 324 211 S 445 282, 501 191 S 593 165, 649 106" fill="none" stroke="url(#routeStroke)" strokeWidth="2" strokeDasharray="4 8"/>
      <g className="property-points" filter="url(#pointGlow)">{[[136,292,4],[219,163,3],[264,253,5],[321,188,3],[324,211,7],[368,277,4],[419,125,4],[425,184,3],[501,191,8],[540,151,4],[581,221,5],[648,106,6],[607,267,3],[291,326,4]].map(([x,y,r],i)=><g key={i} className={`art-point point-${i}`}><circle cx={x} cy={y} r={r+8} fill="#3797ff" opacity=".1"/><circle cx={x} cy={y} r={r} fill="url(#pointCore)"/></g>)}</g>
      <g className="art-crosshair" stroke="#a9deff" strokeOpacity=".36"><path d="M501 171v40M481 191h40"/><circle cx="501" cy="191" r="18" fill="none" strokeDasharray="2 5"/></g>
      <text x="515" y="181" fill="#a8c9e7" opacity=".7" fontSize="10" letterSpacing="2">PROPERTY CLUSTER</text>
    </svg>
    <div className="art-readout"><span>SPATIAL INDEX</span><strong>LONGITUDE × VALUE</strong><small>PRIORITY SEARCH TREE</small></div>
  </div>
}

function Dashboard({ onExit }) {
  const [page, setPage] = useState('Overview')
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [activity, setActivity] = useState([])

  useEffect(() => { getProperties().then(setProperties).catch(e => setError(apiError(e))).finally(() => setLoading(false)) }, [])
  useEffect(() => { const handler = e => setPage(e.detail); window.addEventListener('spatialestate:navigate', handler); return () => window.removeEventListener('spatialestate:navigate', handler) }, [])
  const go = (name) => { setPage(name); setMobileNav(false) }

  return <div className="shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><SpatialEstateLogo size={38}/><button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <nav aria-label="Primary navigation">{nav.map(({ name, icon: Icon }) => <button key={name} onClick={() => go(name)} className={`nav-link ${page === name ? 'active' : ''}`}><Icon size={17}/><span>{name}</span></button>)}</nav>
    </aside>
    {mobileNav && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <main className="main">
      <header className="topbar"><button className="menu-toggle" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumbs"><span>SpatialEstate</span><span className="crumb-sep">/</span><strong>{page}</strong></div><div className="top-actions"><button className="exit-demo" onClick={onExit}>Exit demo</button></div></header>
      <div className="page-wrap"><div className={`page-heading ${page==='Overview'?'overview-heading':''}`}><div><div className="eyebrow">SPATIAL INTELLIGENCE <span>·</span> HYDERABAD, INDIA</div><h1>{page==='Overview'?'Hyderabad, in context.':page}</h1><p>{page==='Overview'?'Location and value across the live property dataset.':pageSubtitle(page)}</p></div></div>
        {error && <div className="notice error-notice"><CircleHelp size={17}/><div><strong>Could not load dataset</strong><span>{error} Check that Django is running and VITE_API_BASE_URL is configured.</span></div></div>}
        {page === 'Overview' && <Overview properties={properties} loading={loading} history={activity}/>}
        {page === 'Property Explorer' && <Explorer properties={properties} loading={loading} failed={Boolean(error)}/>}
        {page === 'Spatial Search' && <SpatialSearch onSearch={async q => { const out = await spatialSearch(q); setActivity(prev => [{ at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), query: `${q.algorithm.toUpperCase()} · ${q.longitude_min}° to ${q.longitude_max}°`, count: out.result_count }, ...prev].slice(0, 5)); return out }} />}
        {page === 'Algorithm Benchmark' && <Benchmark onSearch={spatialSearch} size={properties.length}/>}
        {page === 'Dataset' && <Dataset properties={properties} loading={loading}/>}
        {page === 'Research & Methodology' && <Methodology/>}
      </div>
    </main>
  </div>
}

function pageSubtitle(page) { return ({ 'Overview': 'Location and value across the live property dataset.', 'Property Explorer': 'Search and compare live property listings.', 'Spatial Search': 'Explore properties by geographic and price ranges.', 'Algorithm Benchmark': 'Compare query cost across three spatial algorithms.', 'Dataset': 'Source, schema and coordinate coverage.', 'Research & Methodology': 'Index structures, workloads and geocoding approach.' })[page] }

function Stat({ label, value, icon: Icon, loading }) { return <div className="stat"><div className="stat-top"><span>{label}</span><Icon size={17}/></div><strong className="stat-value">{loading ? <i className="skeleton"/> : value}</strong></div> }
function SectionTitle({ title, detail, right }) { return <div className="section-title"><div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>{right}</div> }
function Empty({ title, detail }) { return <div className="empty"><div className="empty-icon"><Database size={18}/></div><strong>{title}</strong><span>{detail}</span></div> }

function Overview({ properties, loading, history }) {
  const coords = properties.filter(hasCoordinates)
  const types = Object.entries(properties.reduce((a,p) => (a[p.property_type || 'Unspecified'] = (a[p.property_type || 'Unspecified'] || 0) + 1, a), {})).map(([name,value]) => ({ name, value })).sort((a,b) => b.value-a.value)
  const prices = properties.map(p => Number(p.price)).filter(Number.isFinite).sort((a,b)=>a-b)
  const cities = new Set(properties.map(p => p.city).filter(Boolean)).size
  const mapCenter = coords.length ? [coords.reduce((s,p)=>s+Number(p.latitude),0)/coords.length, coords.reduce((s,p)=>s+Number(p.longitude),0)/coords.length] : [17.385,78.4867]
  return <>
    <div className="stat-grid"><Stat label="Properties" value={fmt(properties.length)} icon={Building2} loading={loading}/><Stat label="Geocoded" value={fmt(coords.length)} icon={MapPin} loading={loading}/><Stat label="Coordinate coverage" value={`${properties.length ? Math.round(coords.length / properties.length * 100) : 0}%`} icon={Compass} loading={loading}/><Stat label="Cities" value={fmt(cities)} icon={Layers3} loading={loading}/></div>
    <div className="overview-grid"><section className="panel chart-panel"><SectionTitle title="Property mix" detail="Distribution by property type"/>{types.length ? <div className="chart-layout"><div className="donut-wrap"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={types} dataKey="value" nameKey="name" innerRadius={65} outerRadius={92} paddingAngle={3} stroke="none">{types.map((_,i)=><Cell key={i} fill={blue[i%blue.length]}/>)}</Pie><Tooltip formatter={v => fmt(v)}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{fmt(properties.length)}</strong><span>properties</span></div></div><div className="legend">{types.map((item,i)=><div className="legend-row" key={item.name}><span className="legend-dot" style={{background:blue[i%blue.length]}}/><span>{item.name}</span><strong>{fmt(item.value)}</strong><small>{properties.length ? Math.round(item.value/properties.length*100) : 0}%</small></div>)}</div></div> : <Empty title="No inventory data" detail="Property type distribution will appear when the API returns records."/>}</section>
      <section className="panel coverage-panel"><SectionTitle title="Geographic coverage" detail="Properties with coordinate pairs" right={<button className="text-button" onClick={()=>window.dispatchEvent(new CustomEvent('spatialestate:navigate',{detail:'Spatial Search'}))}>Open spatial search <ArrowUpRight size={14}/></button>}/>{coords.length ? <><div className="coverage-kpi"><strong>{Math.round(coords.length/Math.max(properties.length,1)*100)}<small>%</small></strong><span>{fmt(coords.length)} / {fmt(properties.length)} properties</span></div><div className="map-frame"><MapContainer center={mapCenter} zoom={10} scrollWheelZoom={false} zoomControl={false} className="leaflet-map"><TileLayer className="osm-dark-tiles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><MapPoints points={coords.slice(0,400)}/></MapContainer><div className="map-caption"><span className="map-key"/> Hyderabad</div></div></> : <Empty title="Coordinates unavailable" detail="No complete coordinate pairs in the live response."/>}</section>
    </div>
    <div className="overview-grid lower-grid"><section className="panel"><SectionTitle title="Price distribution" detail="Live listing counts by asking price"/>{prices.length ? <div className="price-chart"><ResponsiveContainer width="100%" height={220}><BarChart data={priceBands(prices)} margin={{top:10,right:4,left:2,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf2"/><XAxis dataKey="band" axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#718096'}}/><YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:'#718096'}}/><Tooltip formatter={v=>[fmt(v),'Properties']}/><Bar dataKey="count" fill="#4a90d9" radius={[3,3,0,0]} maxBarSize={42}/></BarChart></ResponsiveContainer></div> : <Empty title="No price records" detail="Numeric prices are not available in the live response."/>}</section>
      <section className="panel activity-panel"><SectionTitle title="Recent spatial searches"/>{history.length ? <div className="activity-list">{history.map((x,i)=><div className="activity-row" key={`${x.at}-${i}`}><div className="activity-icon"><Search size={15}/></div><div className="activity-copy"><strong>{x.query}</strong><span>{x.at}</span></div><span className="activity-count">{fmt(x.count)} results</span></div>)}</div> : <div className="activity-empty">No searches yet</div>}</section>
    </div>
  </>
}
function priceBands(prices) { const bands = [{band:'< ₹50L', min:0, max:5000000},{band:'₹50L–1Cr',min:5000000,max:10000000},{band:'₹1–2Cr',min:10000000,max:20000000},{band:'₹2–5Cr',min:20000000,max:50000000},{band:'> ₹5Cr',min:50000000,max:Infinity}]; return bands.map(b=>({band:b.band,count:prices.filter(p=>p>=b.min&&p<b.max).length})) }
function hasCoordinates(p) { return Number.isFinite(Number(p.latitude)) && Number.isFinite(Number(p.longitude)) && p.latitude !== '' && p.longitude !== '' && p.latitude != null && p.longitude != null }
function MapPoints({ points }) { return points.map((p,i)=><CircleMarker key={p.id || i} center={[Number(p.latitude),Number(p.longitude)]} radius={4} pathOptions={{color:'#c9f7ff',weight:1,fillColor:'#348dff',fillOpacity:.9}}><Popup><strong>{p.title}</strong><br/>{money(p.price)} · {loc(p)}</Popup></CircleMarker>) }

function Explorer({ properties, loading, failed }) {
  const [search,setSearch]=useState(''), [type,setType]=useState('All types'), [sort,setSort]=useState('Newest'), [page,setPage]=useState(1), [minPrice,setMinPrice]=useState(''), [maxPrice,setMaxPrice]=useState(''), [minArea,setMinArea]=useState(''), [maxArea,setMaxArea]=useState('')
  const types=useMemo(()=>['All types',...new Set(properties.map(p=>p.property_type).filter(Boolean))],[properties])
  const filtered=useMemo(()=>properties.filter(p=>(!search||`${p.title||''} ${p.city||''} ${p.address||''}`.toLowerCase().includes(search.toLowerCase()))&&(type==='All types'||p.property_type===type)&&(!minPrice||Number(p.price)>=Number(minPrice)*100000)&&(!maxPrice||Number(p.price)<=Number(maxPrice)*100000)&&(!minArea||Number(p.area_sqft)>=Number(minArea))&&(!maxArea||Number(p.area_sqft)<=Number(maxArea))),[properties,search,type,minPrice,maxPrice,minArea,maxArea])
  const sorted=[...filtered].sort((a,b)=>sort==='Price: low to high'?Number(a.price)-Number(b.price):sort==='Price: high to low'?Number(b.price)-Number(a.price):sort==='Area: largest'?Number(b.area_sqft)-Number(a.area_sqft):new Date(b.created_at)-new Date(a.created_at))
  const per=8, pages=Math.max(1,Math.ceil(sorted.length/per)), rows=sorted.slice((page-1)*per,page*per)
  useEffect(()=>setPage(1),[search,type,minPrice,maxPrice,minArea,maxArea,sort])
  return <>
    <section className="panel filter-panel"><div className="filter-main">
      <label className="search-field"><Search size={17}/><input aria-label="Search property" placeholder="Title, city or address" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button onClick={()=>setSearch('')} aria-label="Clear search"><X size={15}/></button>}</label>
      <label className="select-label"><span>Type</span><select value={type} onChange={e=>setType(e.target.value)}>{types.map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="select-label"><span>Sort</span><select value={sort} onChange={e=>setSort(e.target.value)}><option>Newest</option><option>Price: low to high</option><option>Price: high to low</option><option>Area: largest</option></select></label>
      <label className="select-label"><span>Min price · ₹L</span><input type="number" min="0" placeholder="Any" value={minPrice} onChange={e=>setMinPrice(e.target.value)}/></label>
      <label className="select-label"><span>Max price · ₹L</span><input type="number" min="0" placeholder="Any" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}/></label>
      <label className="select-label"><span>Min area · sqft</span><input type="number" min="0" placeholder="Any" value={minArea} onChange={e=>setMinArea(e.target.value)}/></label>
      <label className="select-label"><span>Max area · sqft</span><input type="number" min="0" placeholder="Any" value={maxArea} onChange={e=>setMaxArea(e.target.value)}/></label>
    </div><div className="filter-summary"><span><Filter size={14}/>{loading?'Loading…':`${fmt(filtered.length)} listings`}</span></div></section>
    {loading ? <Empty title="Loading listings" detail="Fetching live property records…"/> : rows.length ? <>
      <div className="property-list">{rows.map(p=>{
        const specs=[p.area_sqft&&`${fmt(p.area_sqft)} sqft`,p.bedrooms&&`${p.bedrooms} bd`,p.bathrooms&&`${p.bathrooms} ba`].filter(Boolean)
        return <article className="property-row" key={p.id}><div className="property-type-icon"><Building2 size={19}/></div><div className="property-info"><div className="property-name-line"><h3>{p.title||`Property ${p.id}`}</h3>{p.property_type&&<span className="type-pill">{p.property_type}</span>}</div>{(p.city||p.address)&&<p><MapPin size={13}/>{loc(p)}</p>}{specs.length>0&&<div className="property-specs">{specs.map((detail,i)=><span key={`${p.id}-${i}`}>{detail}</span>)}</div>}</div><div className="property-price"><strong>{money(p.price)}</strong></div></article>
      })}</div>
      <div className="pagination"><span>{fmt((page-1)*per+1)}–{fmt(Math.min(page*per,sorted.length))} of {fmt(sorted.length)}</span><div><button disabled={page<=1} onClick={()=>setPage(page-1)} aria-label="Previous page"><ChevronLeft size={16}/></button><span className="page-number">{page} / {pages}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)} aria-label="Next page"><ChevronRight size={16}/></button></div></div>
    </> : <div className="panel"><Empty title={failed?'Listings unavailable':'No matching listings'} detail={failed?'The dataset could not be loaded. Reload the page to try again.':'Adjust your search or filters.'}/></div>}
  </>
}

const defaultQuery={longitude_min:'78.30',longitude_max:'78.60',latitude_min:'17.20',latitude_max:'17.60',min_price:'5000000',algorithm:'pst'}
function SpatialSearch({ onSearch }) {
  const [q,setQ]=useState(defaultQuery),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  // Editing the query clears old results so they are never shown against new inputs.
  const change=(key,value)=>{if(busy)return;setQ(prev=>({...prev,[key]:value}));setResult(null);setError('')}
  async function submit(e){e.preventDefault();const invalid=queryError(q,q.algorithm==='rtree')||(q.algorithm==='rtree'?'':priceError(q));setError(invalid);setResult(null);if(invalid)return;setBusy(true);try{const out=await onSearch(apiQuery(q));setResult(out)}catch(err){setError(apiError(err))}finally{setBusy(false)}}
  const needsLat=q.algorithm==='rtree'
  return <div className="spatial-layout">
    <section className="panel query-panel"><SectionTitle title="Build a query"/><form onSubmit={submit} noValidate>
      <fieldset><legend>Algorithm</legend><div className="algorithm-options">{[['linear','Linear Search','Longitude + price'],['pst','Priority Search Tree','Longitude + price'],['rtree','R-tree','Longitude + latitude']].map(([v,title,sub])=><label key={v} className={`algorithm-option ${q.algorithm===v?'selected':''}`}><input type="radio" name="algorithm" value={v} checked={q.algorithm===v} onChange={()=>change('algorithm',v)}/><span className="radio-mark"/><span><strong>{title}</strong><small>{sub}</small></span></label>)}</div></fieldset>
      <div className="form-section"><h3>Longitude <span>degrees</span></h3><div className="input-pair"><label>Min<input required type="number" step="any" value={q.longitude_min} onChange={e=>change('longitude_min',e.target.value)}/></label><label>Max<input required type="number" step="any" value={q.longitude_max} onChange={e=>change('longitude_max',e.target.value)}/></label></div></div>
      {needsLat&&<div className="form-section"><h3>Latitude <span>degrees</span></h3><div className="input-pair"><label>Min<input required type="number" step="any" value={q.latitude_min} onChange={e=>change('latitude_min',e.target.value)}/></label><label>Max<input required type="number" step="any" value={q.latitude_max} onChange={e=>change('latitude_max',e.target.value)}/></label></div></div>}
      {q.algorithm!=='rtree'&&<div className="form-section"><h3>Price floor <span>INR</span></h3><label className="full-input"><span>₹</span><input type="number" min="0" value={q.min_price} onChange={e=>change('min_price',e.target.value)}/></label></div>}
      <div className="query-note"><CircleHelp size={14}/><span>{q.algorithm==='rtree'?'R-tree uses a longitude–latitude rectangle; no price predicate.':q.algorithm==='pst'?'PST tests longitude range and minimum price.':'Linear scan tests each record against longitude and minimum price.'}</span></div>
      <button className="primary-button" disabled={busy}><Search size={16}/>{busy?'Searching…':'Run spatial query'}</button>
    </form></section>
    <div className="spatial-results">
      <section className="panel map-results"><SectionTitle title="Spatial field" detail="Hyderabad · live coordinates"/><div className="search-map"><MapContainer center={[17.385,78.4867]} zoom={10} scrollWheelZoom className="leaflet-map"><TileLayer className="osm-dark-tiles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><MapBounds q={q} result={result}/>{result?.results?.filter(p=>p.latitude!=null&&p.longitude!=null).map((p,i)=><CircleMarker key={p.id||i} center={[p.latitude,p.longitude]} radius={6} pathOptions={{color:'#d6f8ff',weight:1.5,fillColor:'#2f8cff',fillOpacity:.98}}><Popup>{p.title} · {money(p.price)}</Popup></CircleMarker>)}</MapContainer>{result&&<div className="map-count"><MapPin size={14}/>{fmt(result.result_count)} results</div>}</div></section>
      <section className="panel results-panel"><SectionTitle title="Query results" detail={result?`${result.algorithm} · ${needsLat?'2D spatial rectangle':'longitude–price three-sided range'}`:'Run a query to inspect matching records'}/>{error&&<div className="inline-error">{error}</div>}{result?<><div className="result-metrics"><div><span>Results</span><strong>{fmt(result.result_count)}</strong></div><div><span>Execution time</span><strong>{result.execution_time_ms}<small> ms</small></strong></div><div><span>{result.nodes_visited!=null?'Nodes visited':'Records examined'}</span><strong>{fmt(result.nodes_visited??result.records_examined)}</strong></div>{result.construction_time_ms!=null&&<div><span>Index build</span><strong>{result.construction_time_ms}<small> ms</small></strong></div>}</div><div className="result-table-wrap"><table><thead><tr><th>PROPERTY</th><th>TYPE</th><th>PRICE</th><th>COORDINATES</th></tr></thead><tbody>{(result.results||[]).slice(0,8).map(p=><tr key={p.id}><td>{p.title}</td><td>{p.property_type}</td><td>{money(p.price)}</td><td className="mono">{p.longitude?.toFixed?.(4)}, {p.latitude?.toFixed?.(4)}</td></tr>)}</tbody></table>{result.results?.length>8&&<div className="table-foot">Showing 8 of {fmt(result.results.length)} matching records</div>}{!result.results?.length&&<Empty title="No records in this range" detail="Adjust your bounds or price threshold and run the query again."/>}</div></>:<div className="result-placeholder"><div className="empty-icon"><SlidersHorizontal size={17}/></div><strong>Configure and run a query</strong><span>Execution metrics and matching properties will appear here.</span></div>}</section></div>
  </div>
}
function MapBounds({q,result}) { const map=useMap(); useEffect(()=>{const points=result?.results?.filter(p=>p.latitude!=null&&p.longitude!=null)||[];let bounds;if(points.length){const lats=points.map(p=>Number(p.latitude)),lons=points.map(p=>Number(p.longitude));bounds=[[Math.min(...lats),Math.min(...lons)],[Math.max(...lats),Math.max(...lons)]]}else if(q.algorithm==='rtree'){bounds=[[Number(q.latitude_min),Number(q.longitude_min)],[Number(q.latitude_max),Number(q.longitude_max)]]}else{bounds=[[17.0,78.1],[17.8,78.8]]}if(bounds.flat().every(Number.isFinite)&&bounds[0][0]<=bounds[1][0]&&bounds[0][1]<=bounds[1][1])map.fitBounds(bounds,{padding:[25,25],maxZoom:13})},[q.algorithm,q.latitude_min,q.latitude_max,q.longitude_min,q.longitude_max,result,map]);return null }

function Benchmark({onSearch,size}) {
  const [q,setQ]=useState(defaultQuery),[runs,setRuns]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  // Requests run one at a time so they do not compete for the server and skew timings.
  const run=async()=>{const invalid=queryError(q,true)||priceError(q);setError(invalid);setRuns(null);if(invalid)return;setBusy(true);try{const linear=await onSearch({...q,algorithm:'linear'}),pst=await onSearch({...q,algorithm:'pst'}),rtree=await onSearch({...q,algorithm:'rtree'});setRuns({linear,pst,rtree})}catch(e){setError(apiError(e))}finally{setBusy(false)}}
  const chart=runs?[{name:'Linear',ms:runs.linear.execution_time_ms,construction:null,examined:runs.linear.records_examined,workload:'Longitude + price'},{name:'PST',ms:runs.pst.execution_time_ms,construction:runs.pst.construction_time_ms,examined:runs.pst.nodes_visited,workload:'Longitude + price'},{name:'R-tree',ms:runs.rtree.execution_time_ms,construction:runs.rtree.construction_time_ms,examined:runs.rtree.records_examined,workload:'Longitude + latitude'}]:[]
  return <><section className="panel benchmark-controls"><div><SectionTitle title="Benchmark workload" detail="PST and linear share a 3-sided query; R-tree runs a 2D rectangle query. Timings are not directly comparable across workloads."/></div><div className="benchmark-inputs"><label>Longitude min<input value={q.longitude_min} onChange={e=>setQ({...q,longitude_min:e.target.value})}/></label><label>Longitude max<input value={q.longitude_max} onChange={e=>setQ({...q,longitude_max:e.target.value})}/></label><label>Latitude min<input value={q.latitude_min} onChange={e=>setQ({...q,latitude_min:e.target.value})}/></label><label>Latitude max<input value={q.latitude_max} onChange={e=>setQ({...q,latitude_max:e.target.value})}/></label><label>Minimum price (INR)<input value={q.min_price} onChange={e=>setQ({...q,min_price:e.target.value})}/></label><button className="primary-button" onClick={run} disabled={busy}><BarChart3 size={16}/>{busy?'Running…':'Run benchmark'}</button></div>{error&&<div className="inline-error">{error}</div>}</section>
    <div className="benchmark-grid"><section className="panel"><SectionTitle title="Execution time" detail="Search phase · milliseconds"/>{runs?<ResponsiveContainer width="100%" height={230}><BarChart data={chart} margin={{top:12,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf2"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={45}/><Tooltip formatter={v=>[`${v} ms`,'Execution time']}/><Bar dataKey="ms" fill="#2463a6" radius={[3,3,0,0]} maxBarSize={52}/></BarChart></ResponsiveContainer>:<Empty title="Benchmark not run" detail="Run the defined workload to collect execution times."/>}</section><section className="panel"><SectionTitle title="Index construction" detail="Per-request build · milliseconds; linear scan has no index"/>{runs?<ResponsiveContainer width="100%" height={230}><BarChart data={chart} margin={{top:12,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf2"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={45}/><Tooltip formatter={v=>[`${v} ms`,'Construction time']}/><Bar dataKey="construction" fill="#4a90d9" radius={[3,3,0,0]} maxBarSize={52}/></BarChart></ResponsiveContainer>:<Empty title="No measurements" detail="Construction measurements populate after the benchmark completes."/>}</section><section className="panel"><SectionTitle title="Work performed" detail="PST node visits; records examined by linear and R-tree"/>{runs?<ResponsiveContainer width="100%" height={230}><BarChart data={chart} margin={{top:12,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf2"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={48}/><Tooltip formatter={v=>[fmt(v),'Records / nodes']}/><Bar dataKey="examined" fill="#6689a7" radius={[3,3,0,0]} maxBarSize={52}/></BarChart></ResponsiveContainer>:<Empty title="No measurements" detail="Work counts populate after the benchmark completes."/>}</section></div>
    <section className="panel benchmark-table"><SectionTitle title="Benchmark results" detail="Each row includes the actual workload used for the measurement" right={<span className="tiny-label">DATASET · {fmt(size)} RECORDS</span>}/><div className="table-wrap"><table><thead><tr><th>ALGORITHM</th><th>QUERY WORKLOAD</th><th>EXECUTION</th><th>RECORDS / NODES</th><th>INDEX BUILD</th><th>RESULTS</th></tr></thead><tbody>{(runs?chart:[{name:'Linear',workload:'Longitude + price'},{name:'Priority Search Tree',workload:'Longitude + price'},{name:'R-tree',workload:'Longitude + latitude'}]).map((r,i)=>{const d=runs?.[['linear','pst','rtree'][i]];return <tr key={r.name}><td><strong>{r.name==='PST'?'Priority Search Tree':r.name}</strong></td><td>{r.workload}</td><td>{d?`${d.execution_time_ms} ms`:'—'}</td><td>{d?fmt(d.nodes_visited??d.records_examined):'—'}</td><td>{d?.construction_time_ms!=null?`${d.construction_time_ms} ms`:d?(i===0?'No index':'Not returned'):'—'}</td><td>{d?fmt(d.result_count):'—'}</td></tr>})}</tbody></table></div><div className="method-note"><CircleHelp size={15}/><span>Each API request builds an index within that request. Reported construction time excludes database retrieval and is returned only for indexed algorithms. Repeat runs may vary with server load.</span></div></section>
  </>
}

function Dataset({properties,loading}) {
  const coords=properties.filter(hasCoordinates).length, missing=properties.length-coords, fields=['title','description','property_type','price','latitude','longitude','city','address','bedrooms','bathrooms','area_sqft','created_at']
  return <><div className="dataset-grid"><section className="panel dataset-source"><div className="source-icon"><Database size={20}/></div><div className="source-meta"><span className="eyebrow">PRIMARY SOURCE</span><h2>Hyderabad House Price dataset</h2><p>Kaggle source named by the project team. Records are served through the configured Django properties API.</p></div></section><section className="panel dataset-summary"><SectionTitle title="Dataset summary" detail="Observed from the live API response"/><div className="summary-grid"><div><span>Records</span><strong>{loading?'…':fmt(properties.length)}</strong></div><div><span>Unique cities</span><strong>{loading?'…':fmt(new Set(properties.map(p=>p.city).filter(Boolean)).size)}</strong></div><div><span>Geocoded</span><strong>{loading?'…':fmt(coords)}</strong></div><div><span>Coordinate coverage</span><strong>{loading?'…':`${properties.length?Math.round(coords/properties.length*100):0}%`}</strong></div></div></section></div>
    <div className="dataset-grid dataset-detail-grid"><section className="panel"><SectionTitle title="Available fields" detail="Schema exposed by the property serializer"/><div className="field-list">{fields.map(f=><div className="field-row" key={f}><code>{f}</code><span>{fieldDescription(f)}</span><Check size={14}/></div>)}</div></section><section className="panel quality-panel"><SectionTitle title="Coordinate quality" detail="Coverage in the live response"/><div className="quality-row"><div><strong>Complete coordinate pairs</strong><span>Numeric latitude and longitude</span></div><strong>{loading?'…':`${coords} / ${properties.length}`}</strong></div><div className="quality-bar"><i style={{width:`${properties.length?coords/properties.length*100:0}%`}}/></div><div className="quality-row"><div><strong>Missing coordinate pairs</strong><span>Excluded from coordinate queries</span></div><strong>{loading?'…':fmt(missing)}</strong></div></section></div>
    <div className="notice"><FileText size={17}/><div><strong>Source and coordinate provenance</strong><span>“Hyderabad House Price Kaggle dataset” is the source description provided by the project. The geocoding workflow resolves address/locality text through Nominatim and assigns coordinates at locality level; these are approximate area locations rather than verified property-level positions. Dataset license, version, and direct source URL are not present in the API response.</span></div></div>
  </>
}
function fieldDescription(f){return ({title:'Listing title',description:'Property description',property_type:'Apartment, villa, house, or plot',price:'Asking price in INR',latitude:'Geographic latitude',longitude:'Geographic longitude',city:'City value from source',address:'Address text',bedrooms:'Bedroom count',bathrooms:'Bathroom count',area_sqft:'Floor area in square feet',created_at:'Record creation timestamp'})[f]}

function Methodology(){return <><section className="panel research-intro"><div className="research-mark"><Compass size={24}/></div><div><span className="eyebrow">RESEARCH CONTRIBUTION</span><h2>Spatial indexes for property discovery</h2><p>The project studies how data structures affect range-query performance over property records. Query semantics matter: an index comparison is meaningful only when algorithms answer equivalent workloads.</p></div></section><div className="method-grid"><section className="panel method-card"><div className="method-num">01</div><div className="method-icon"><Layers3 size={19}/></div><h3>Priority Search Tree</h3><p>A balanced structure combining a search tree over longitude with a max-heap priority over price. Each node stores a property and a longitude split value.</p><div className="diagram"><div className="diagram-top">max price priority</div><div className="diagram-branch"><span/><span/></div><div className="diagram-nodes"><i>west longitudes</i><i>east longitudes</i></div><div className="diagram-axis">longitude →</div></div><div className="method-spec"><span>Query</span><code>longitude ∈ [x₁, x₂], price ≥ p</code></div></section><section className="panel method-card"><div className="method-num">02</div><div className="method-icon"><Search size={19}/></div><h3>Linear Search</h3><p>The baseline scans each available property and tests longitude and price conditions. It requires no index construction and examines the full set.</p><div className="scan-visual"><div className="scan-line">{Array.from({length:12},(_,i)=><i className={i%4===0?'hit':''} key={i}/>)}</div><span>Each record is checked sequentially</span><div className="scan-caption"><code>O(n)</code><small>time per query</small></div></div><div className="method-spec"><span>Query</span><code>longitude ∈ [x₁, x₂], price ≥ p</code></div></section><section className="panel method-card"><div className="method-num">03</div><div className="method-icon"><Map size={19}/></div><h3>R-tree</h3><p>A spatial index organizes bounding rectangles around point coordinates, pruning regions that do not overlap the requested geographic rectangle.</p><div className="rtree-visual"><div className="outer-rect"><div className="inner-rect"><span/><span/><span/><span/></div></div><div className="rtree-labels"><span>latitude ↑</span><span>longitude →</span></div></div><div className="method-spec"><span>Query</span><code>(longitude, latitude) rectangle</code></div></section></div>
    <section className="panel methodology-panel"><SectionTitle title="Benchmark methodology" detail="Current backend measurement boundaries"/><div className="methodology-columns"><div><h3>Workload equivalence</h3><p>Linear Search and PST answer a three-sided range query over longitude and minimum price. R-tree answers a two-dimensional longitude–latitude rectangle. Their result sets and predicates differ, so their timings should be reported as separate workloads.</p></div><div><h3>What the API measures</h3><p>Execution time is measured inside the algorithm search call. It excludes API serialization and database retrieval. PST and R-tree return per-request construction time; the index is rebuilt on each request. Linear Search has no construction step.</p></div><div><h3>Approximate geocoding</h3><p>Missing coordinates are resolved from address or locality text with Nominatim. Multiple properties at the same locality can share one point, so map positions represent approximate locality coverage rather than verified building entrances.</p></div></div><div className="method-note"><CircleHelp size={15}/><span>For a fair future comparison, implement equivalent predicates on all indexes, report query and build phases separately, and repeat measurements across a fixed set of workloads.</span></div></section>
  </>}

export default App
