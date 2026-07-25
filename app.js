const data = {
  busRoutes: [
    { id: 'M15', color: '#075b9b', stops: [['Central', 12, 74], ['Guindy', 43, 57], ['Airport', 69, 36], ['Tambaram', 88, 20]] },
    { id: '21G', color: '#157a42', stops: [['Broadway', 14, 18], ['T. Nagar', 38, 37], ['Sholinganallur', 65, 61], ['Kelambakkam', 89, 79]] }
  ],
  railRoutes: [
    { id: 'MSB-TBM', color: '#7139a5', stops: [['Beach', 12, 18], ['Egmore', 31, 31], ['Guindy', 60, 53], ['Tambaram', 89, 76]] },
    { id: 'MAS-AJJ', color: '#a65800', stops: [['Central', 14, 76], ['Avadi', 39, 61], ['Tiruvallur', 67, 43], ['Arakkonam', 89, 24]] }
  ],
  buses: [
    { id: 'TN 01 N 2471', route: 'M15', progress: .46, next: 'Airport', eta: 8, occupancy: 'Moderate', status: 'On time' },
    { id: 'TN 01 N 3920', route: '21G', progress: .60, next: 'Kelambakkam', eta: 11, occupancy: 'High', status: 'Delayed' },
    { id: 'TN 01 N 1528', route: 'M15', progress: .18, next: 'Guindy', eta: 16, occupancy: 'Low', status: 'On time' }
  ],
  trains: [
    { id: 'EMU 43216', route: 'MSB-TBM', progress: .52, next: 'Guindy', eta: 5, occupancy: 'High', status: 'On time', platform: '4' },
    { id: 'MEMU 66021', route: 'MAS-AJJ', progress: .71, next: 'Arakkonam', eta: 14, occupancy: 'Moderate', status: 'Delayed', platform: '2' },
    { id: 'EMU 43104', route: 'MSB-TBM', progress: .22, next: 'Egmore', eta: 9, occupancy: 'Moderate', status: 'On time', platform: '1' }
  ],
  duties: [
    { id: 1, user: 'driver', role: 'Driver', duty: 'Morning city service', route: 'M15', vehicle: 'TN 01 N 2471', time: '06:00 - 14:00', status: 'Pending' },
    { id: 2, user: 'conductor', role: 'Conductor', duty: 'Evening express service', route: '21G', vehicle: 'TN 01 N 3920', time: '14:00 - 22:00', status: 'Pending' },
    { id: 3, user: 'pilot', role: 'Railway Pilot', duty: 'Suburban EMU service', route: 'MSB-TBM', vehicle: 'EMU 43216', time: '05:30 - 13:30', status: 'Accepted' }
  ],
  leaves: [],
  pnr: { '7429185630': { passenger: 'Ananya S.', train: 'MEMU 66021', route: 'Chennai Central - Arakkonam', coach: 'D2', seat: '42', status: 'Confirmed', platform: '2', departure: '18:40' } },
  safety: {
    luggage: [{ id: 'LUG-218', item: 'Blue trolley bag', station: 'Chennai Central', match: '92%', status: 'Owner notified' }, { id: 'LUG-221', item: 'Black backpack', station: 'Tambaram', match: '76%', status: 'Verification pending' }],
    signals: [{ id: 'SIG-07', location: 'Guindy south block', issue: 'Voltage fluctuation', risk: 'Medium', action: 'Maintenance crew en route' }, { id: 'SIG-12', location: 'Avadi junction', issue: 'Sensor drift detected', risk: 'Low', action: 'Inspection scheduled 18:30' }],
    sos: [{ id: 'SOS-415', source: 'Coach D2, MEMU 66021', issue: 'Medical assistance', status: 'Station team dispatched', age: '2 min' }, { id: 'SOS-409', source: 'Platform 4, Chennai Central', issue: 'Passenger support', status: 'Resolved', age: '18 min' }],
    theft: [{ id: 'CV-883', location: 'Egmore concourse', confidence: '87%', event: 'Unattended bag movement pattern', status: 'Security verification' }, { id: 'CV-879', location: 'Tambaram platform 2', confidence: '73%', event: 'Restricted area intrusion', status: 'Patrol notified' }]
  }
};

data.complaints = [];

let selectedRole = '';
let selectedTransport = 'bus';
let currentUser = null;
let passengerMode = 'bus';
let activeAdminTab = 'operations';
let feedTimer;
const $ = (id) => document.getElementById(id);
const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));

function showPage(id) { document.querySelectorAll('.page').forEach((page) => page.classList.toggle('active', page.id === id)); }
function template(id) { return $(id).content.cloneNode(true); }
function mountTemplate(id) { const target = $('appContent'); target.replaceChildren(template(id)); }
function statusClass(status) { return status === 'On time' || status === 'Accepted' || status === 'Resolved' || status === 'Confirmed' ? 'ok' : status.includes('Pending') || status.includes('Delayed') || status.includes('Verification') ? 'warning' : 'danger'; }

const roleInfo = { admin: ['Administrator access', 'Admin'], driver: ['Driver access', 'Driver'], conductor: ['Conductor access', 'Conductor'], pilot: ['Railway pilot access', 'Pilot'], passenger: ['Passenger access', 'Passenger'] };
function setLoginRole(role) {
  selectedRole = role;
  document.querySelectorAll('.login-role').forEach((item) => item.classList.toggle('active', item.dataset.role === role));
  const info = roleInfo[role];
  $('loginTitle').textContent = `${selectedTransport === 'bus' ? 'Bus' : 'Railway'} ${info[0]}`;
  $('loginRoleLabel').textContent = info[1];
  $('loginHint').textContent = 'Select your role, then use Login to open the dashboard.';
  $('loginError').textContent = '';
}
function updateLoginRoles() {
  document.querySelectorAll('.login-role').forEach((button) => {
    const isBusOnly = ['driver', 'conductor'].includes(button.dataset.role);
    const isRailOnly = button.dataset.role === 'pilot';
    button.hidden = (selectedTransport === 'bus' && isRailOnly) || (selectedTransport === 'rail' && isBusOnly);
  });
}
document.querySelectorAll('[data-transport]').forEach((card) => card.addEventListener('click', () => {
  selectedTransport = card.dataset.transport;
  updateLoginRoles(); setLoginRole('admin'); $('loginForm').reset(); showPage('loginPage');
}));
document.querySelectorAll('.login-role').forEach((button) => button.addEventListener('click', () => setLoginRole(button.dataset.role)));
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', logout));
$('logoutButton').addEventListener('click', logout);
$('loginForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const accounts = { admin: { role: 'admin', name: 'Operations Administrator' }, driver: { role: 'staff', name: 'Ravi Kumar', staffRole: 'Driver' }, conductor: { role: 'staff', name: 'Karthik Raj', staffRole: 'Conductor' }, pilot: { role: 'staff', name: 'Meera Iyer', staffRole: 'Railway Pilot' }, passenger: { role: 'passenger', name: 'Passenger' } };
  const account = accounts[selectedRole];
  passengerMode = selectedTransport;
  currentUser = { username: selectedRole, ...account }; $('accountLabel').textContent = account.role === 'admin' ? 'Central Operations' : account.name; showPage('appPage');
  if (account.role === 'admin') renderAdmin(); else if (account.role === 'staff') renderStaff(); else renderPassenger();
  clearInterval(feedTimer); feedTimer = setInterval(updateFeed, 2500);
});
function logout() { clearInterval(feedTimer); currentUser = null; showPage('entryPage'); }

function point(stops, progress) { const p = progress * (stops.length - 1); const i = Math.min(Math.floor(p), stops.length - 2); const n = p - i; return { x: stops[i][1] + (stops[i + 1][1] - stops[i][1]) * n, y: stops[i][2] + (stops[i + 1][2] - stops[i][2]) * n }; }
function line(a, b, color) { const dx = b[1] - a[1], dy = b[2] - a[2]; return `left:${a[1]}%;top:${a[2]}%;width:${Math.hypot(dx,dy)}%;transform:rotate(${Math.atan2(dy,dx) * 180 / Math.PI}deg);--route:${color}`; }
function mapMarkup(routes, vehicles, type) {
  const parts = [];
  routes.forEach((route) => { route.stops.slice(0, -1).forEach((stop, index) => parts.push(`<i class="route" style="${line(stop, route.stops[index + 1], route.color)}"></i>`)); route.stops.forEach((stop) => parts.push(`<i class="stop" style="left:${stop[1]}%;top:${stop[2]}%;--route:${route.color}"></i><b class="stop-label" style="left:${stop[1]}%;top:${stop[2]}%">${stop[0]}</b>`)); });
  vehicles.forEach((vehicle) => { const route = routes.find((item) => item.id === vehicle.route), p = point(route.stops, vehicle.progress); parts.push(`<i class="vehicle" style="left:${p.x}%;top:${p.y}%;--route:${route.color}" title="${vehicle.id}">${type}</i>`); });
  return parts.join('');
}
function metricsMarkup() { return `<div class="metrics"><article class="metric"><span>Active buses</span><strong>${data.buses.length}</strong><small>GPS reporting</small></article><article class="metric"><span>Active trains</span><strong>${data.trains.length}</strong><small>IoT connected</small></article><article class="metric"><span>On-time performance</span><strong>92%</strong><small>AI forecast: stable</small></article><article class="metric"><span>Open safety alerts</span><strong>4</strong><small>Response teams active</small></article></div>`; }
function serviceTable(items, train = false) { return `<div class="panel table-wrap"><div class="panel-head"><div><p class="eyebrow">Live service feed</p><h2>${train ? 'Railway' : 'Bus'} services</h2></div></div><table><thead><tr><th>${train ? 'Train' : 'Bus'}</th><th>Route</th><th>Next stop</th><th>ETA</th><th>Occupancy</th><th>Status</th></tr></thead><tbody>${items.map((item) => `<tr><td><strong>${item.id}</strong></td><td>${item.route}</td><td>${item.next}</td><td>${item.eta} min</td><td>${item.occupancy}</td><td><span class="status ${statusClass(item.status)}">${item.status}</span></td></tr>`).join('')}</tbody></table></div>`; }
function renderAdmin() { mountTemplate('adminTemplate'); bindAdminTabs(); renderAdminPanel(); }
function bindAdminTabs() { document.querySelectorAll('[data-admin-tab]').forEach((button) => button.addEventListener('click', () => { activeAdminTab = button.dataset.adminTab; document.querySelectorAll('[data-admin-tab]').forEach((item) => item.classList.toggle('active', item === button)); renderAdminPanel(); })); }
function renderAdminPanel() { const panel = $('adminPanel'); if (activeAdminTab === 'operations') { panel.innerHTML = `${metricsMarkup()}<div class="dashboard-grid"><article class="panel"><div class="panel-head"><div><p class="eyebrow">GPS and IoT telemetry</p><h2>Unified bus and rail network</h2></div><span class="live"><i></i> Updating</span></div><div class="map">${mapMarkup(data.busRoutes, data.buses, 'BUS')}${mapMarkup(data.railRoutes, data.trains, 'TRN')}</div><div class="map-key"><span><i class="key-dot" style="--route:#075b9b"></i>Bus M15</span><span><i class="key-dot" style="--route:#157a42"></i>Bus 21G</span><span><i class="key-dot" style="--route:#7139a5"></i>Rail MSB-TBM</span><span><i class="key-dot" style="--route:#a65800"></i>Rail MAS-AJJ</span></div></article><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI response</p><h2>Priority alerts</h2></div></div><div class="alert-list"><article class="alert-card"><strong>Signal condition watch</strong><p>Guindy south block: voltage variance detected. Crew ETA 12 min.</p><span class="status warning">Medium risk</span></article><article class="alert-card"><strong>Passenger SOS</strong><p>Medical assistance requested in MEMU 66021 coach D2.</p><span class="status danger">Response active</span></article><article class="alert-card"><strong>Predictive maintenance</strong><p>TN 01 N 3920 brake wear pattern: inspection scheduled after shift.</p><span class="status warning">Service watch</span></article></div></article></div>${serviceTable(data.buses)}${serviceTable(data.trains, true)}`; return; }
  if (activeAdminTab === 'rail-safety') { panel.innerHTML = safetyMarkup(); return; }
  panel.innerHTML = `<div class="metrics"><article class="metric"><span>Delay prediction</span><strong>87%</strong><small>Confidence on 3 alerts</small></article><article class="metric"><span>Maintenance prevented</span><strong>12</strong><small>Potential failures this month</small></article><article class="metric"><span>Station crowd score</span><strong>0.64</strong><small>Chennai Central: moderate</small></article><article class="metric"><span>Digital tickets today</span><strong>8,421</strong><small>Cloud settlement healthy</small></article></div><div class="safety-grid"><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI schedule optimization</p><h2>Recommended actions</h2></div></div><div class="ai-list"><div class="ai-item"><strong>Move relief bus to Airport corridor</strong><span>Projected passenger load reaches 88% at 18:10. Expected wait reduction: 6 min.</span></div><div class="ai-item"><strong>Hold MEMU 66021 for 3 minutes</strong><span>Signal recovery model predicts conflict-free crossing and avoids a 14-minute downstream delay.</span></div><div class="ai-item"><strong>Platform 4 crowd diversion</strong><span>Send passenger guidance toward platform 5 exit. Crowd density likely to fall 21%.</span></div></div></article><article class="panel"><div class="panel-head"><div><p class="eyebrow">Response timeline</p><h2>Signal alert SIG-07</h2></div></div><div class="timeline"><div class="timeline-item"><strong>18:04 - Sensor anomaly detected</strong>IoT voltage readings crossed the prediction threshold.</div><div class="timeline-item"><strong>18:05 - AI risk assessment</strong>Classified medium risk; no passenger impact predicted.</div><div class="timeline-item"><strong>18:07 - Crew assigned</strong>Nearest maintenance team acknowledged dispatch.</div><div class="timeline-item"><strong>18:16 - Expected resolution</strong>Monitor confirmation and automatic timetable recovery.</div></div></article></div>`; }
function safetyMarkup() { const cards = (items, title, field) => `<article class="panel"><div class="panel-head"><div><p class="eyebrow">Railway safety</p><h2>${title}</h2></div></div><div class="alert-list">${items.map((item) => `<article class="alert-card"><strong>${item.id} - ${item[field]}</strong><p>${Object.entries(item).filter(([key]) => !['id', field].includes(key)).map(([key,value]) => `${key}: ${value}`).join(' | ')}</p></article>`).join('')}</div></article>`; return `<div class="signal-grid"><article class="metric"><span>Lost luggage matches</span><strong>2</strong><small>RFID and camera matches</small></article><article class="metric"><span>Signal failures</span><strong>2</strong><small>Predictive monitoring active</small></article><article class="metric"><span>SOS cases</span><strong>1</strong><small>Active response coordination</small></article></div><div class="safety-grid">${cards(data.safety.luggage, 'Lost luggage tracking', 'item')}${cards(data.safety.signals, 'Signal failure monitoring', 'location')}${cards(data.safety.sos, 'Passenger SOS response', 'source')}${cards(data.safety.theft, 'AI theft detection', 'location')}</div>`; }
function renderStaff() { mountTemplate('staffTemplate'); $('staffGreeting').textContent = `Hello, ${currentUser.name}`; $('staffSubtext').textContent = `${currentUser.staffRole} dashboard. Accept a duty or request reassignment; operations will receive the update immediately.`; renderDuties(); renderLeaveHistory(); $('leaveForm').addEventListener('submit', submitLeave); }
function renderDuties() { const duties = data.duties.filter((duty) => duty.user === currentUser.username); $('dutyList').innerHTML = duties.map((duty) => `<article class="duty"><div class="duty-top"><strong>${duty.duty}</strong><span class="status ${statusClass(duty.status)}">${duty.status}</span></div><p>${duty.route} | ${duty.vehicle}<br />${duty.time}</p>${duty.status === 'Pending' ? `<div class="duty-actions"><button class="accept" data-duty="${duty.id}" data-action="accept">Accept duty</button><button data-duty="${duty.id}" data-action="reassign">Request reassignment</button></div>` : ''}</article>`).join('') || '<p class="note">No current duty assignment.</p>'; document.querySelectorAll('[data-duty]').forEach((button) => button.addEventListener('click', updateDuty)); }
function updateDuty(event) { const duty = data.duties.find((item) => item.id === Number(event.currentTarget.dataset.duty)); duty.status = event.currentTarget.dataset.action === 'accept' ? 'Accepted' : 'Reassignment requested'; renderDuties(); }
function submitLeave(event) { event.preventDefault(); data.leaves.unshift({ user: currentUser.username, date: $('leaveDate').value, type: $('leaveType').value, reason: $('leaveReason').value, status: 'Pending review' }); event.target.reset(); renderLeaveHistory(); }
function renderLeaveHistory() { const leaves = data.leaves.filter((leave) => leave.user === currentUser.username); $('leaveHistory').innerHTML = leaves.map((leave) => `<div class="note"><strong>${esc(leave.type)} - ${esc(leave.date)}</strong><br />${esc(leave.reason)}<br /><span class="status warning">${leave.status}</span></div>`).join('') || '<div class="note">No leave requests submitted.</div>'; }
function renderPassenger() { mountTemplate('passengerTemplate'); document.querySelectorAll('[data-passenger-mode]').forEach((button) => button.addEventListener('click', () => { passengerMode = button.dataset.passengerMode; document.querySelectorAll('[data-passenger-mode]').forEach((item) => item.classList.toggle('active', item === button)); renderPassengerContent(); })); renderPassengerContent(); }
function renderPassengerContent() { const host = $('passengerContent'); if (passengerMode === 'bus') { host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Live bus tracking</p><h2>M15 to Tambaram</h2><div class="map mobile-map">${mapMarkup(data.busRoutes, data.buses, 'BUS')}</div></article><article class="passenger-card"><p class="eyebrow">AI arrival prediction</p>${data.buses.map((bus) => `<div class="arrival"><div class="arrival-top"><strong>${bus.route} - ${bus.next}</strong><span class="eta">${bus.eta} min</span></div><p>${bus.id} | ${bus.occupancy} crowding | Prediction confidence 94%</p></div>`).join('')}</article><article class="passenger-card"><p class="eyebrow">Digital ticketing</p><h2>QR ticket wallet</h2><p class="hint">3 active tickets. Tap-to-validate is simulated in this prototype.</p></article></div>`; return; }
  host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Train live tracking</p><h2>Suburban rail network</h2><div class="map mobile-map">${mapMarkup(data.railRoutes, data.trains, 'TRN')}</div></article><article class="passenger-card"><p class="eyebrow">PNR check</p><form id="pnrForm" class="pnr-form"><input id="pnrInput" inputmode="numeric" placeholder="Enter 10-digit PNR" /><button class="primary" type="submit">Check</button></form><div id="pnrResult" class="pnr-result">Try dummy PNR: 7429185630</div></article><article class="passenger-card"><p class="eyebrow">Rail arrivals</p>${data.trains.map((train) => `<div class="arrival"><div class="arrival-top"><strong>${train.route} - ${train.next}</strong><span class="eta">${train.eta} min</span></div><p>${train.id} | Platform ${train.platform} | ${train.occupancy} occupancy</p></div>`).join('')}</article></div>`; $('pnrForm').addEventListener('submit', checkPnr); }
function checkPnr(event) { event.preventDefault(); const pnr = data.pnr[$('pnrInput').value.trim()]; $('pnrResult').innerHTML = pnr ? `<strong>${pnr.status}</strong><br />${pnr.passenger} | ${pnr.train}<br />${pnr.route}<br />Coach ${pnr.coach}, seat ${pnr.seat} | Platform ${pnr.platform} | ${pnr.departure}` : 'PNR not found in the demonstration data.'; }
function updateFeed() { const active = currentUser?.role === 'passenger' ? (passengerMode === 'bus' ? data.buses : data.trains) : [...data.buses, ...data.trains]; active.forEach((item, index) => { item.progress = (item.progress + .012 + index * .003) % 1; item.eta = Math.max(1, item.eta + (Math.random() > .66 ? 1 : -1)); }); if (currentUser?.role === 'admin') renderAdminPanel(); if (currentUser?.role === 'passenger') renderPassengerContent(); }

// Keep each session inside the transport system chosen before login.
function metricsMarkup() {
  const vehicles = selectedTransport === 'bus' ? data.buses : data.trains;
  const label = selectedTransport === 'bus' ? 'buses' : 'trains';
  return `<div class="metrics"><article class="metric"><span>Active ${label}</span><strong>${vehicles.length}</strong><small>GPS and IoT reporting</small></article><article class="metric"><span>On-time performance</span><strong>92%</strong><small>AI forecast: stable</small></article><article class="metric"><span>Open alerts</span><strong>${selectedTransport === 'rail' ? 4 : 2}</strong><small>Response teams active</small></article><article class="metric"><span>Passenger load</span><strong>68%</strong><small>Network average</small></article></div>`;
}
function renderAdmin() {
  mountTemplate('adminTemplate');
  activeAdminTab = 'operations';
  const safetyTab = document.querySelector('[data-admin-tab="rail-safety"]');
  safetyTab.style.display = selectedTransport === 'rail' ? '' : 'none';
  bindAdminTabs();
  renderAdminPanel();
}
function renderAdminPanel() {
  const panel = $('adminPanel');
  const isBus = selectedTransport === 'bus';
  const routes = isBus ? data.busRoutes : data.railRoutes;
  const vehicles = isBus ? data.buses : data.trains;
  const type = isBus ? 'BUS' : 'TRN';
  const systemName = isBus ? 'Bus' : 'Railway';
  if (activeAdminTab === 'operations') {
    panel.innerHTML = `${metricsMarkup()}<div class="dashboard-grid"><article class="panel"><div class="panel-head"><div><p class="eyebrow">GPS and IoT telemetry</p><h2>${systemName} network map</h2></div><span class="live"><i></i> Updating</span></div><div class="map">${mapMarkup(routes, vehicles, type)}</div><div class="map-key">${routes.map((route) => `<span><i class="key-dot" style="--route:${route.color}"></i>${route.id}</span>`).join('')}</div></article><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI response</p><h2>${systemName} alerts</h2></div></div><div class="alert-list">${isBus ? '<article class="alert-card"><strong>Peak load forecast</strong><p>Airport corridor may reach 88% occupancy at 18:10. Relief bus recommended.</p><span class="status warning">Service watch</span></article><article class="alert-card"><strong>Predictive maintenance</strong><p>TN 01 N 3920 brake wear pattern: inspection after current shift.</p><span class="status warning">Maintenance</span></article>' : '<article class="alert-card"><strong>Signal condition watch</strong><p>Guindy south block voltage variance detected. Crew ETA 12 min.</p><span class="status warning">Medium risk</span></article><article class="alert-card"><strong>Passenger SOS</strong><p>Medical assistance requested in MEMU 66021 coach D2.</p><span class="status danger">Response active</span></article>'}</div></article></div>${serviceTable(vehicles, !isBus)}`;
    return;
  }
  if (activeAdminTab === 'rail-safety') { panel.innerHTML = safetyMarkup(); return; }
  panel.innerHTML = `<div class="metrics"><article class="metric"><span>Delay prediction</span><strong>87%</strong><small>Confidence on current alerts</small></article><article class="metric"><span>Maintenance prevented</span><strong>${isBus ? 7 : 12}</strong><small>Potential failures this month</small></article><article class="metric"><span>Schedule optimization</span><strong>14 min</strong><small>Estimated delay avoided</small></article><article class="metric"><span>Digital tickets today</span><strong>8,421</strong><small>Cloud settlement healthy</small></article></div><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI schedule optimization</p><h2>${systemName} recommendations</h2></div></div><div class="ai-list"><div class="ai-item"><strong>${isBus ? 'Move relief bus to Airport corridor' : 'Hold MEMU 66021 for 3 minutes'}</strong><span>${isBus ? 'Projected passenger load reaches 88%; expected waiting-time reduction is 6 minutes.' : 'Signal recovery model predicts a conflict-free crossing and avoids downstream delay.'}</span></div><div class="ai-item"><strong>Update passenger information feed</strong><span>Live occupancy and arrival predictions have been refreshed from the simulated cloud feed.</span></div></div></article>`;
}
function renderPassenger() {
  mountTemplate('passengerTemplate');
  document.querySelector('.mobile-tabs').style.display = 'none';
  renderPassengerContent();
}
function renderPassengerContent() {
  const host = $('passengerContent');
  if (selectedTransport === 'bus') {
    host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Live bus tracking</p><h2>M15 to Tambaram</h2><div class="map mobile-map">${mapMarkup(data.busRoutes, data.buses, 'BUS')}</div></article><article class="passenger-card"><p class="eyebrow">AI arrival prediction</p>${data.buses.map((bus) => `<div class="arrival"><div class="arrival-top"><strong>${bus.route} - ${bus.next}</strong><span class="eta">${bus.eta} min</span></div><p>${bus.id} | ${bus.occupancy} crowding | Prediction confidence 94%</p></div>`).join('')}</article><article class="passenger-card"><p class="eyebrow">Digital ticketing</p><h2>QR ticket wallet</h2><p class="hint">3 active tickets. Tap-to-validate is simulated in this prototype.</p></article></div>`;
    return;
  }
  host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Train live tracking</p><h2>Suburban rail network</h2><div class="map mobile-map">${mapMarkup(data.railRoutes, data.trains, 'TRN')}</div></article><article class="passenger-card"><p class="eyebrow">PNR check</p><form id="pnrForm" class="pnr-form"><input id="pnrInput" inputmode="numeric" placeholder="Enter 10-digit PNR" /><button class="primary" type="submit">Check</button></form><div id="pnrResult" class="pnr-result">Try dummy PNR: 7429185630</div></article><article class="passenger-card"><p class="eyebrow">Rail arrivals</p>${data.trains.map((train) => `<div class="arrival"><div class="arrival-top"><strong>${train.route} - ${train.next}</strong><span class="eta">${train.eta} min</span></div><p>${train.id} | Platform ${train.platform} | ${train.occupancy} occupancy</p></div>`).join('')}</article></div>`;
  $('pnrForm').addEventListener('submit', checkPnr);
}
function updateFeed() {
  const active = selectedTransport === 'bus' ? data.buses : data.trains;
  active.forEach((item, index) => { item.progress = (item.progress + .012 + index * .003) % 1; item.eta = Math.max(1, item.eta + (Math.random() > .66 ? 1 : -1)); });
  if (currentUser?.role === 'admin') renderAdminPanel();
  if (currentUser?.role === 'passenger') renderPassengerContent();
}

function schedulerMarkup(isBus) {
  const routeOptions = (isBus ? data.busRoutes : data.railRoutes).map((route) => `<option value="${route.id}">${route.id}</option>`).join('');
  const date = new Date().toISOString().slice(0, 10);
  if (isBus) {
    return `<article class="panel"><div class="panel-head"><div><p class="eyebrow">Duty scheduler</p><h2>Allocate bus staff and service</h2></div></div><form id="schedulerForm" class="form-grid"><label>Driver<select id="dutyDriver"><option value="driver">Ravi Kumar</option></select></label><label>Conductor<select id="dutyConductor"><option value="conductor">Karthik Raj</option></select></label><label>Bus number<input id="dutyVehicle" value="TN 01 N 5108" required /></label><label>Route<select id="dutyRoute">${routeOptions}</select></label><label>Date<input id="dutyDate" type="date" value="${date}" required /></label><label>Shift<select id="dutyShift"><option>06:00 - 14:00</option><option>14:00 - 22:00</option></select></label><button class="primary full" type="submit">Allocate bus duty</button></form></article>`;
  }
  return `<article class="panel"><div class="panel-head"><div><p class="eyebrow">Duty scheduler</p><h2>Allocate railway service</h2></div></div><form id="schedulerForm" class="form-grid"><label>Railway pilot<select id="dutyPilot"><option value="pilot">Meera Iyer</option></select></label><label>Train number<input id="dutyVehicle" value="EMU 43216" required /></label><label>Rail route<select id="dutyRoute">${routeOptions}</select></label><label>Date<input id="dutyDate" type="date" value="${date}" required /></label><label>Shift<select id="dutyShift"><option>05:30 - 13:30</option><option>13:30 - 21:30</option></select></label><label><span>Service type</span><input value="Suburban passenger" readonly /></label><button class="primary full" type="submit">Allocate railway duty</button></form></article>`;
}
function allocationTable(isBus) {
  const routes = isBus ? data.busRoutes.map((route) => route.id) : data.railRoutes.map((route) => route.id);
  const duties = data.duties.filter((duty) => routes.includes(duty.route));
  return `<article class="panel table-wrap"><div class="panel-head"><div><p class="eyebrow">Staff allocation status</p><h2>Duty acceptance feed</h2></div></div><table><thead><tr><th>Staff</th><th>Role</th><th>Route</th><th>Vehicle</th><th>Shift</th><th>Status</th></tr></thead><tbody>${duties.map((duty) => `<tr><td>${duty.user === 'driver' ? 'Ravi Kumar' : duty.user === 'conductor' ? 'Karthik Raj' : 'Meera Iyer'}</td><td>${duty.role}</td><td>${duty.route}</td><td>${duty.vehicle}</td><td>${duty.time}</td><td><span class="status ${statusClass(duty.status)}">${duty.status}</span></td></tr>`).join('')}</tbody></table></article>`;
}
function bindScheduler(isBus) {
  $('schedulerForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const route = $('dutyRoute').value;
    const vehicle = $('dutyVehicle').value.trim();
    const shift = `${$('dutyDate').value} | ${$('dutyShift').value}`;
    if (!vehicle) return;
    const created = [];
    if (isBus) {
      created.push({ id: Date.now(), user: $('dutyDriver').value, role: 'Driver', duty: 'Scheduled bus service', route, vehicle, time: shift, status: 'Pending' });
      created.push({ id: Date.now() + 1, user: $('dutyConductor').value, role: 'Conductor', duty: 'Scheduled bus service', route, vehicle, time: shift, status: 'Pending' });
    } else {
      created.push({ id: Date.now(), user: $('dutyPilot').value, role: 'Railway Pilot', duty: 'Scheduled railway service', route, vehicle, time: shift, status: 'Pending' });
    }
    data.duties.unshift(...created);
    renderAdminPanel();
  });
}
function renderAdminPanel() {
  const panel = $('adminPanel');
  const isBus = selectedTransport === 'bus';
  const routes = isBus ? data.busRoutes : data.railRoutes;
  const vehicles = isBus ? data.buses : data.trains;
  const type = isBus ? 'BUS' : 'TRN';
  const systemName = isBus ? 'Bus' : 'Railway';
  if (activeAdminTab === 'operations') {
    panel.innerHTML = `${metricsMarkup()}<div class="dashboard-grid"><article class="panel"><div class="panel-head"><div><p class="eyebrow">GPS and IoT telemetry</p><h2>${systemName} network map</h2></div><span class="live"><i></i> Updating</span></div><div class="map">${mapMarkup(routes, vehicles, type)}</div><div class="map-key">${routes.map((route) => `<span><i class="key-dot" style="--route:${route.color}"></i>${route.id}</span>`).join('')}</div></article><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI response</p><h2>${systemName} alerts</h2></div></div><div class="alert-list">${isBus ? '<article class="alert-card"><strong>Peak load forecast</strong><p>Airport corridor may reach 88% occupancy at 18:10. Relief bus recommended.</p><span class="status warning">Service watch</span></article><article class="alert-card"><strong>Predictive maintenance</strong><p>TN 01 N 3920 brake wear pattern: inspection after current shift.</p><span class="status warning">Maintenance</span></article>' : '<article class="alert-card"><strong>Signal condition watch</strong><p>Guindy south block voltage variance detected. Crew ETA 12 min.</p><span class="status warning">Medium risk</span></article><article class="alert-card"><strong>Passenger SOS</strong><p>Medical assistance requested in MEMU 66021 coach D2.</p><span class="status danger">Response active</span></article>'}</div></article></div>${schedulerMarkup(isBus)}${allocationTable(isBus)}${serviceTable(vehicles, !isBus)}`;
    bindScheduler(isBus);
    return;
  }
  if (activeAdminTab === 'rail-safety') { panel.innerHTML = safetyMarkup(); return; }
  panel.innerHTML = `<div class="metrics"><article class="metric"><span>Delay prediction</span><strong>87%</strong><small>Confidence on current alerts</small></article><article class="metric"><span>Maintenance prevented</span><strong>${isBus ? 7 : 12}</strong><small>Potential failures this month</small></article><article class="metric"><span>Schedule optimization</span><strong>14 min</strong><small>Estimated delay avoided</small></article><article class="metric"><span>Digital tickets today</span><strong>8,421</strong><small>Cloud settlement healthy</small></article></div><article class="panel"><div class="panel-head"><div><p class="eyebrow">AI schedule optimization</p><h2>${systemName} recommendations</h2></div></div><div class="ai-list"><div class="ai-item"><strong>${isBus ? 'Move relief bus to Airport corridor' : 'Hold MEMU 66021 for 3 minutes'}</strong><span>${isBus ? 'Projected passenger load reaches 88%; expected waiting-time reduction is 6 minutes.' : 'Signal recovery model predicts a conflict-free crossing and avoids downstream delay.'}</span></div></div></article>`;
}

function complaintFormMarkup(id, title, types) {
  return `<article class="panel"><div class="panel-head"><div><p class="eyebrow">Service support</p><h2>${title}</h2></div></div><form id="${id}" class="form-grid"><label>Complaint type<select id="${id}Type">${types.map((type) => `<option>${type}</option>`).join('')}</select></label><label>Service or vehicle number<input id="${id}Vehicle" placeholder="Example: TN 01 N 2471" /></label><label class="full">Describe the issue<textarea id="${id}Text" required placeholder="Share the details of your complaint"></textarea></label><button class="primary full" type="submit">Submit complaint</button></form><div id="${id}History" class="note-list"></div></article>`;
}
function submitComplaint(event, owner, formId) {
  event.preventDefault();
  const text = $(`${formId}Text`).value.trim();
  if (!text) return;
  data.complaints.unshift({ owner, type: $(`${formId}Type`).value, vehicle: $(`${formId}Vehicle`).value.trim() || 'Not specified', text, status: 'Received' });
  event.target.reset();
  renderComplaintHistory(owner, formId);
}
function renderComplaintHistory(owner, formId) {
  $(`${formId}History`).innerHTML = data.complaints.filter((complaint) => complaint.owner === owner).map((complaint) => `<div class="note"><strong>${esc(complaint.type)}</strong> - ${esc(complaint.vehicle)}<br />${esc(complaint.text)}<br /><span class="status warning">${complaint.status}</span></div>`).join('') || '<div class="note">No complaints submitted.</div>';
}
function renderStaff() {
  mountTemplate('staffTemplate');
  $('staffGreeting').textContent = `Hello, ${currentUser.name}`;
  $('staffSubtext').textContent = `${currentUser.staffRole} dashboard. Accept a duty or request reassignment; operations will receive the update immediately.`;
  renderDuties(); renderLeaveHistory(); $('leaveForm').addEventListener('submit', submitLeave);
  if (selectedTransport === 'bus' && ['driver', 'conductor'].includes(currentUser.username)) {
    const section = document.querySelector('.staff-layout');
    section.insertAdjacentHTML('afterend', `<section class="staff-layout"><div>${complaintFormMarkup('staffComplaintForm', 'Bus condition complaint', ['Mechanical condition', 'Cleanliness', 'Safety equipment', 'Breakdown', 'Other'])}</div></section>`);
    $('staffComplaintForm').addEventListener('submit', (event) => submitComplaint(event, currentUser.username, 'staffComplaintForm'));
    renderComplaintHistory(currentUser.username, 'staffComplaintForm');
  }
}
function renderPassengerContent() {
  const host = $('passengerContent');
  const form = complaintFormMarkup('passengerComplaintForm', 'Passenger complaint', ['Service delay', 'Driver or conductor behaviour', 'Crowding', 'Ticket issue', 'Safety concern', 'Other']);
  if (selectedTransport === 'bus') {
    host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Live bus tracking</p><h2>M15 to Tambaram</h2><div class="map mobile-map">${mapMarkup(data.busRoutes, data.buses, 'BUS')}</div></article><article class="passenger-card"><p class="eyebrow">AI arrival prediction</p>${data.buses.map((bus) => `<div class="arrival"><div class="arrival-top"><strong>${bus.route} - ${bus.next}</strong><span class="eta">${bus.eta} min</span></div><p>${bus.id} | ${bus.occupancy} crowding | Prediction confidence 94%</p></div>`).join('')}</article><article class="passenger-card"><p class="eyebrow">Digital ticketing</p><h2>QR ticket wallet</h2><p class="hint">3 active tickets. Tap-to-validate is simulated in this prototype.</p></article>${form}</div>`;
  } else {
    host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Train live tracking</p><h2>Suburban rail network</h2><div class="map mobile-map">${mapMarkup(data.railRoutes, data.trains, 'TRN')}</div></article><article class="passenger-card"><p class="eyebrow">PNR check</p><form id="pnrForm" class="pnr-form"><input id="pnrInput" inputmode="numeric" placeholder="Enter 10-digit PNR" /><button class="primary" type="submit">Check</button></form><div id="pnrResult" class="pnr-result">Try dummy PNR: 7429185630</div></article><article class="passenger-card"><p class="eyebrow">Rail arrivals</p>${data.trains.map((train) => `<div class="arrival"><div class="arrival-top"><strong>${train.route} - ${train.next}</strong><span class="eta">${train.eta} min</span></div><p>${train.id} | Platform ${train.platform} | ${train.occupancy} occupancy</p></div>`).join('')}</article>${form}</div>`;
    $('pnrForm').addEventListener('submit', checkPnr);
  }
  $('passengerComplaintForm').addEventListener('submit', (event) => submitComplaint(event, 'passenger', 'passengerComplaintForm'));
  renderComplaintHistory('passenger', 'passengerComplaintForm');
}

function checkPnr(event) {
  event.preventDefault();
  const pnrNumber = $('pnrInput').value.replace(/\D/g, '');
  const pnr = data.pnr[pnrNumber];
  $('pnrResult').innerHTML = pnr ? `<strong>${pnr.status}</strong><br />${pnr.passenger} | ${pnr.train}<br />${pnr.route}<br />Coach ${pnr.coach}, seat ${pnr.seat} | Platform ${pnr.platform} | ${pnr.departure}` : 'PNR not found. Use demo PNR 7429185630.';
}
function ticketMarkup() {
  return `<article class="passenger-card"><p class="eyebrow">E-ticket</p><h2>Digital travel ticket</h2><p class="hint">Generate a demonstration QR e-ticket for this journey.</p><button class="primary" id="ticketButton" type="button">Generate e-ticket</button><div id="ticketResult" class="pnr-result">No active e-ticket generated.</div></article>`;
}
function bindTicket() {
  $('ticketButton').addEventListener('click', () => {
    const ticketId = `SPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const route = selectedTransport === 'bus' ? 'M15 Chennai Central to Tambaram' : 'MEMU 66021 Chennai Central to Arakkonam';
    $('ticketResult').innerHTML = `<strong>E-ticket generated</strong><br />Ticket: ${ticketId}<br />${route}<br />Status: Ready for QR validation`;
  });
}
function renderPassengerContent() {
  const host = $('passengerContent');
  const form = complaintFormMarkup('passengerComplaintForm', 'Passenger complaint', ['Service delay', 'Driver or conductor behaviour', 'Crowding', 'Ticket issue', 'Safety concern', 'Other']);
  if (selectedTransport === 'bus') {
    host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Live bus tracking</p><h2>M15 to Tambaram</h2><div class="map mobile-map">${mapMarkup(data.busRoutes, data.buses, 'BUS')}</div></article><article class="passenger-card"><p class="eyebrow">AI arrival prediction</p>${data.buses.map((bus) => `<div class="arrival"><div class="arrival-top"><strong>${bus.route} - ${bus.next}</strong><span class="eta">${bus.eta} min</span></div><p>${bus.id} | ${bus.occupancy} crowding | Prediction confidence 94%</p></div>`).join('')}</article>${ticketMarkup()}${form}</div>`;
  } else {
    host.innerHTML = `<div class="mobile-section"><article class="passenger-card"><p class="eyebrow">Train live tracking</p><h2>Suburban rail network</h2><div class="map mobile-map">${mapMarkup(data.railRoutes, data.trains, 'TRN')}</div></article><article class="passenger-card"><p class="eyebrow">PNR check</p><form id="pnrForm" class="pnr-form"><input id="pnrInput" inputmode="numeric" placeholder="Enter 10-digit PNR" /><button class="primary" type="submit">Check</button></form><div id="pnrResult" class="pnr-result">Try dummy PNR: 7429185630</div></article><article class="passenger-card"><p class="eyebrow">Rail arrivals</p>${data.trains.map((train) => `<div class="arrival"><div class="arrival-top"><strong>${train.route} - ${train.next}</strong><span class="eta">${train.eta} min</span></div><p>${train.id} | Platform ${train.platform} | ${train.occupancy} occupancy</p></div>`).join('')}</article>${ticketMarkup()}${form}</div>`;
    $('pnrForm').addEventListener('submit', checkPnr);
  }
  bindTicket();
  $('passengerComplaintForm').addEventListener('submit', (event) => submitComplaint(event, 'passenger', 'passengerComplaintForm'));
  renderComplaintHistory('passenger', 'passengerComplaintForm');
}
