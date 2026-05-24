(function () {
  'use strict';

  const API_BASE = 'http://localhost:8080/api';

  const user = JSON.parse(localStorage.getItem('swadeshUser') || 'null');
  const token = localStorage.getItem('swadeshToken');

  if (document.body.classList.contains('dashboard-body')) {
    if (!user || !token) {
      window.location.href = 'admin-login.html';
    }
  }

  async function api(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    };
    const res = await fetch(API_BASE + path, { ...options, headers });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.message || 'Request failed');
    }
    return json;
  }

  function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function switchPanel(panelId) {
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    document.querySelectorAll('.sidebar-nav a').forEach((a) => a.classList.remove('active'));
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.add('active');
    const link = document.querySelector(`.sidebar-nav a[data-panel="${panelId}"]`);
    if (link) link.classList.add('active');
    const titles = {
      overview: 'Dashboard Overview',
      branches: 'Branch Management',
      members: 'Members',
      staff: 'Staff',
      'member-attendance': 'Member Attendance',
      'staff-attendance': 'Staff Attendance',
      billing: 'Billing & Payments',
      revenue: 'Revenue Reports',
      whatsapp: 'WhatsApp Bulk Messages',
      'ai-workout': 'AI Workout Planner',
      'ai-diet': 'AI Diet Planner',
      settings: 'Settings'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[panelId] || 'Dashboard';
  }

  document.querySelectorAll('.sidebar-nav a[data-panel]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      switchPanel(a.dataset.panel);
      document.querySelector('.sidebar')?.classList.remove('open');
    });
  });

  const sidebarToggle = document.querySelector('.sidebar-toggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      document.querySelector('.sidebar')?.classList.toggle('open');
    });
  }

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('swadeshUser');
    localStorage.removeItem('swadeshToken');
    window.location.href = 'admin-login.html';
  });

  if (user) {
    const badge = document.getElementById('userBadge');
    if (badge) badge.textContent = user.name || user.email;
  }

  const gymId = user?.gymId || localStorage.getItem('gymId');

  async function loadOverview() {
    try {
      const [membersRes, staffRes, branchesRes] = await Promise.all([
        gymId ? api('/members/gym/' + gymId).catch(() => ({ data: [] })) : { data: [] },
        gymId ? api('/staff/gym/' + gymId).catch(() => ({ data: [] })) : { data: [] },
        gymId ? api('/branches/gym/' + gymId).catch(() => ({ data: [] })) : { data: [] }
      ]);

      const members = membersRes.data || [];
      const staff = staffRes.data || [];
      const branches = branchesRes.data || [];

      let revenue = 0;
      let pending = 0;

      if (gymId) {
        try {
          const rev = await api('/reports/revenue/gym/' + gymId);
          revenue = rev.data?.totalRevenue || 0;
          pending = rev.data?.pendingAmount || 0;
        } catch (_) {}
      }

      const activeMembers = members.filter((m) => m.active).length;

      setText('statMembers', members.length);
      setText('statActive', activeMembers);
      setText('statRevenue', '₹' + formatNum(revenue));
      setText('statPending', '₹' + formatNum(pending));
      setText('statStaff', staff.length);
      setText('statBranches', branches.length);
    } catch (e) {
      console.warn('Overview load:', e.message);
    }
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString('en-IN');
  }

  async function loadBranches() {
    if (!gymId) return;
    try {
      const res = await api('/branches/gym/' + gymId);
      const tbody = document.querySelector('#branchesTable tbody');
      if (!tbody) return;
      tbody.innerHTML = (res.data || [])
        .map(
          (b) => `
        <tr>
          <td>${escapeHtml(b.name)}</td>
          <td>${escapeHtml(b.address || '')}</td>
          <td>${escapeHtml(b.phone || '')}</td>
          <td>${escapeHtml(b.managerName || '')}</td>
          <td><span class="badge ${b.active ? 'badge-success' : 'badge-danger'}">${b.active ? 'Active' : 'Inactive'}</span></td>
        </tr>`
        )
        .join('');
      populateBranchSelects(res.data || []);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  function populateBranchSelects(branches) {
    const selects = document.querySelectorAll('.branch-select');
    selects.forEach((sel) => {
      const current = sel.value;
      sel.innerHTML =
        '<option value="">Select branch</option>' +
        branches.map((b) => `<option value="${b.id}">${escapeHtml(b.name)}</option>`).join('');
      if (current) sel.value = current;
    });
  }

  async function loadMembers(branchId) {
    const bid = branchId || document.getElementById('memberBranchFilter')?.value;
    if (!bid) return;
    try {
      const res = await api('/members/branch/' + bid);
      const tbody = document.querySelector('#membersTable tbody');
      if (!tbody) return;
      tbody.innerHTML = (res.data || [])
        .map(
          (m) => `
        <tr>
          <td>${escapeHtml(m.name)}</td>
          <td>${escapeHtml(m.phone)}</td>
          <td>${escapeHtml(m.membershipPlan || '')}</td>
          <td>${m.premiumMember ? '<span class="badge badge-info">Premium</span>' : '-'}</td>
          <td><span class="badge ${m.active ? 'badge-success' : 'badge-danger'}">${m.active ? 'Active' : 'Inactive'}</span></td>
          <td class="action-btns">
            <button class="btn-dash btn-dash-success btn-sm-checkin" data-id="${m.id}" data-type="member">Check In</button>
            <button class="btn-dash btn-dash-danger btn-sm-delete-member" data-id="${m.id}">Delete</button>
          </td>
        </tr>`
        )
        .join('');
      bindMemberActions();
      populateMemberSelect(res.data || []);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  function populateMemberSelect(members) {
    const sel = document.getElementById('billingMemberId');
    if (!sel) return;
    sel.innerHTML =
      '<option value="">Select member</option>' +
      members.map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('');
    const aiSel = document.getElementById('aiMemberId');
    if (aiSel) {
      aiSel.innerHTML = sel.innerHTML;
    }
  }

  async function loadStaff(branchId) {
    const bid = branchId || document.getElementById('staffBranchFilter')?.value;
    if (!bid) return;
    try {
      const res = await api('/staff/branch/' + bid);
      const tbody = document.querySelector('#staffTable tbody');
      if (!tbody) return;
      tbody.innerHTML = (res.data || [])
        .map(
          (s) => `
        <tr>
          <td>${escapeHtml(s.name)}</td>
          <td>${escapeHtml(s.phone)}</td>
          <td>${escapeHtml(s.role || '')}</td>
          <td>₹${formatNum(s.salary)}</td>
          <td><span class="badge ${s.active ? 'badge-success' : 'badge-danger'}">${s.active ? 'Active' : 'Inactive'}</span></td>
          <td>
            <button class="btn-dash btn-dash-success btn-sm-checkin" data-id="${s.id}" data-type="staff">Check In</button>
            <button class="btn-dash btn-dash-danger btn-sm-delete-staff" data-id="${s.id}">Delete</button>
          </td>
        </tr>`
        )
        .join('');
      bindStaffActions();
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function loadBilling(branchId) {
    const bid = branchId || document.getElementById('billingBranchFilter')?.value;
    if (!bid) return;
    try {
      const res = await api('/billing/branch/' + bid);
      const tbody = document.querySelector('#billingTable tbody');
      if (!tbody) return;
      tbody.innerHTML = (res.data || [])
        .map(
          (b) => `
        <tr>
          <td>${escapeHtml(b.memberId)}</td>
          <td>₹${formatNum(b.amount)}</td>
          <td><span class="badge badge-${b.paymentStatus === 'PAID' ? 'success' : b.paymentStatus === 'PENDING' ? 'warning' : 'danger'}">${b.paymentStatus}</span></td>
          <td>${escapeHtml(b.paymentMode || '')}</td>
          <td>${escapeHtml((b.billingDate || '').toString().slice(0, 10))}</td>
        </tr>`
        )
        .join('');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function loadRevenue() {
    const branchId = document.getElementById('revenueBranchSelect')?.value;
    if (!branchId && !gymId) return;
    try {
      let data;
      if (branchId) {
        const res = await api('/reports/revenue/branch/' + branchId);
        data = res.data;
      } else if (gymId) {
        const res = await api('/reports/revenue/gym/' + gymId);
        data = res.data;
      }
      if (!data) return;
      document.getElementById('revTotal').textContent = '₹' + formatNum(data.totalRevenue);
      document.getElementById('revPaid').textContent = '₹' + formatNum(data.paidAmount);
      document.getElementById('revPending').textContent = '₹' + formatNum(data.pendingAmount);
      const chart = document.getElementById('revenueChart');
      if (chart && data.monthlyBreakdown) {
        const max = Math.max(...data.monthlyBreakdown.map((x) => x.amount), 1);
        chart.innerHTML = data.monthlyBreakdown
          .map(
            (m) =>
              `<div class="chart-bar" style="height:${Math.max(20, (m.amount / max) * 160)}px" title="${m.month}: ₹${m.amount}"></div>`
          )
          .join('');
      }
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  function bindMemberActions() {
    document.querySelectorAll('.btn-sm-delete-member').forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm('Delete this member?')) return;
        try {
          await api('/members/' + btn.dataset.id, { method: 'DELETE' });
          showToast('Member deleted');
          loadMembers();
          loadOverview();
        } catch (e) {
          showToast(e.message, 'error');
        }
      };
    });
    document.querySelectorAll('.btn-sm-checkin[data-type="member"]').forEach((btn) => {
      btn.onclick = () => checkIn(btn.dataset.id, 'MEMBER');
    });
  }

  function bindStaffActions() {
    document.querySelectorAll('.btn-sm-delete-staff').forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm('Delete this staff member?')) return;
        try {
          await api('/staff/' + btn.dataset.id, { method: 'DELETE' });
          showToast('Staff deleted');
          loadStaff();
          loadOverview();
        } catch (e) {
          showToast(e.message, 'error');
        }
      };
    });
    document.querySelectorAll('.btn-sm-checkin[data-type="staff"]').forEach((btn) => {
      btn.onclick = () => checkIn(btn.dataset.id, 'STAFF');
    });
  }

  async function checkIn(personId, personType) {
    const branchId =
      document.getElementById('memberBranchFilter')?.value ||
      document.getElementById('staffBranchFilter')?.value;
    if (!branchId || !gymId) {
      showToast('Select a branch first', 'error');
      return;
    }
    const path =
      personType === 'MEMBER' ? '/attendance/member/check-in' : '/attendance/staff/check-in';
    try {
      await api(path, {
        method: 'POST',
        body: JSON.stringify({ gymId, branchId, personId, personType })
      });
      showToast('Check-in recorded');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  document.getElementById('branchForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/branches', {
        method: 'POST',
        body: JSON.stringify({
          gymId,
          name: fd.get('name'),
          address: fd.get('address'),
          phone: fd.get('phone'),
          managerName: fd.get('managerName'),
          active: true
        })
      });
      showToast('Branch added');
      e.target.reset();
      loadBranches();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('memberForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/members', {
        method: 'POST',
        body: JSON.stringify({
          gymId,
          branchId: fd.get('branchId'),
          name: fd.get('name'),
          phone: fd.get('phone'),
          email: fd.get('email'),
          gender: fd.get('gender'),
          age: parseInt(fd.get('age'), 10),
          weight: parseFloat(fd.get('weight')),
          goal: fd.get('goal'),
          membershipPlan: fd.get('membershipPlan'),
          startDate: fd.get('startDate'),
          endDate: fd.get('endDate'),
          premiumMember: fd.get('premiumMember') === 'on',
          active: true
        })
      });
      showToast('Member added');
      e.target.reset();
      loadMembers(fd.get('branchId'));
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('staffForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/staff', {
        method: 'POST',
        body: JSON.stringify({
          gymId,
          branchId: fd.get('branchId'),
          name: fd.get('name'),
          phone: fd.get('phone'),
          role: fd.get('role'),
          salary: parseFloat(fd.get('salary')),
          active: true
        })
      });
      showToast('Staff added');
      e.target.reset();
      loadStaff(fd.get('branchId'));
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('billingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/billing', {
        method: 'POST',
        body: JSON.stringify({
          gymId,
          branchId: fd.get('branchId'),
          memberId: fd.get('memberId'),
          amount: parseFloat(fd.get('amount')),
          paymentStatus: fd.get('paymentStatus'),
          paymentMode: fd.get('paymentMode'),
          billingDate: fd.get('billingDate') || new Date().toISOString().slice(0, 10)
        })
      });
      showToast('Billing record added');
      e.target.reset();
      loadBilling(fd.get('branchId'));
      loadOverview();
      loadRevenue();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('whatsappForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/messages/whatsapp/bulk', {
        method: 'POST',
        body: JSON.stringify({
          gymId,
          branchId: fd.get('branchId'),
          targetType: fd.get('targetType'),
          message: fd.get('message')
        })
      });
      showToast(res.message || 'Messages queued');
      e.target.reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('workoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/ai/workout-plan', {
        method: 'POST',
        body: JSON.stringify({
          memberId: fd.get('memberId'),
          goal: fd.get('goal'),
          weight: parseFloat(fd.get('weight')),
          age: parseInt(fd.get('age'), 10),
          gender: fd.get('gender'),
          fitnessLevel: fd.get('fitnessLevel')
        })
      });
      document.getElementById('workoutResult').textContent = res.data?.recommendation || res.data;
      showToast('Workout plan generated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('dietForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/ai/diet-plan', {
        method: 'POST',
        body: JSON.stringify({
          memberId: fd.get('memberId'),
          goal: fd.get('goal'),
          weight: parseFloat(fd.get('weight')),
          age: parseInt(fd.get('age'), 10),
          gender: fd.get('gender'),
          fitnessLevel: fd.get('fitnessLevel')
        })
      });
      document.getElementById('dietResult').textContent = res.data?.recommendation || res.data;
      showToast('Diet plan generated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('memberBranchFilter')?.addEventListener('change', (e) => {
    loadMembers(e.target.value);
  });

  document.getElementById('staffBranchFilter')?.addEventListener('change', (e) => {
    loadStaff(e.target.value);
  });

  document.getElementById('billingBranchFilter')?.addEventListener('change', (e) => {
    loadMembers(e.target.value);
    loadBilling(e.target.value);
  });

  document.getElementById('revenueBranchSelect')?.addEventListener('change', loadRevenue);

  function escapeHtml(s) {
    if (!s) return '';
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  if (document.body.classList.contains('dashboard-body')) {
    switchPanel('overview');
    if (gymId) {
      loadOverview();
      loadBranches().then(() => {
        const firstBranch = document.querySelector('.branch-select option:nth-child(2)');
        if (firstBranch) {
          document.querySelectorAll('.branch-select').forEach((s) => (s.value = firstBranch.value));
          loadMembers(firstBranch.value);
          loadStaff(firstBranch.value);
          loadBilling(firstBranch.value);
        }
      });
      loadRevenue();
    }
  }

  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('loginError');
    const fd = new FormData(e.target);
    try {
      const res = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: fd.get('email'),
          password: fd.get('password')
        })
      });
      localStorage.setItem('swadeshToken', res.data.token);
      localStorage.setItem('swadeshUser', JSON.stringify(res.data.user));
      if (res.data.user.gymId) localStorage.setItem('gymId', res.data.user.gymId);
      window.location.href = 'admin-dashboard.html';
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message;
        errEl.classList.add('show');
      }
    }
  });
})();
