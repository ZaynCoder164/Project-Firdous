const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

function getTokens() {
  if (typeof window === 'undefined') return { access: null, refresh: null };
  return {
    access: localStorage.getItem('access_token'),
    refresh: localStorage.getItem('refresh_token'),
  };
}

function setTokens(access, refresh) {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}

function clearTokens() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function fetchAPI(endpoint, options = {}) {
  const { access } = getTokens();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (access) {
    headers['Authorization'] = `Bearer ${access}`;
  }

  let res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If 401, try refreshing the token
  if (res.status === 401 && access) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${refreshed}`;
      res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });
    }
  }

  return res;
}

async function refreshAccessToken() {
  const { refresh } = getTokens();
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (res.ok) {
      const data = await res.json();
      setTokens(data.access, refresh);
      return data.access;
    }
  } catch (e) {
    // refresh failed
  }
  clearTokens();
  return null;
}

// ========== AUTH ==========

export async function apiLogin(email, password) {
  const res = await fetchAPI('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (res.ok) {
    setTokens(data.access, data.refresh);
  }
  return { ok: res.ok, data };
}

export async function apiRegister(email, password, full_name) {
  const res = await fetchAPI('/auth/register/', {
    method: 'POST',
    body: JSON.stringify({ email, password, full_name }),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

export async function apiGetProfile() {
  const res = await fetchAPI('/auth/profile/');
  if (!res.ok) return null;
  return await res.json();
}

export async function apiUpdateProfile(data) {
  const res = await fetchAPI('/auth/profile/', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return await res.json();
}

export function apiLogout() {
  clearTokens();
}

export function isLoggedIn() {
  return !!getTokens().access;
}

// ========== ROOM TYPES ==========

export async function apiGetRoomTypes() {
  const res = await fetchAPI('/room-types/');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function apiGetRoomType(slug) {
  const res = await fetchAPI(`/room-types/${slug}/`);
  if (!res.ok) return null;
  return await res.json();
}

// ========== ROOMS ==========

// The backend returns Room objects with a nested room_type object.
// Components expect flat fields (room.name, room.price_per_night, etc.)
// This function flattens them so no component needs to change.
function transformRoom(room) {
  const rt = room.room_type || {};
  return {
    ...room,
    name: rt.name || `Room ${room.room_number}`,
    description: rt.description || '',
    price_per_night: parseFloat(rt.base_price) || 0,
    capacity: rt.capacity || 2,
    size_sqft: rt.size_sqft || 300,
    bed_count: rt.bed_count || 1,
    bed_type: rt.bed_type || '',
    room_type: rt.type || 'double',           // flatten to string e.g. 'deluxe'
    room_type_id: rt.id || null,              // preserve UUID for create/edit payload
    amenities: (rt.amenities || []).map(a => a.name),  // array of strings
    images: (rt.gallery || []).map(g => g.image_url).filter(Boolean),
  };
}

export async function apiGetRooms(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/rooms/${query ? '?' + query : ''}`);
  const data = await res.json();
  if (!res.ok) {
    console.error('apiGetRooms error:', data);
    return [];
  }
  return Array.isArray(data) ? data.map(transformRoom) : [];
}

export async function apiGetRoom(id) {
  const res = await fetchAPI(`/rooms/${id}/`);
  if (!res.ok) return null;
  const data = await res.json();
  return transformRoom(data);
}

export async function apiCreateRoom(data) {
  const res = await fetchAPI('/rooms/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiUpdateRoom(id, data) {
  const res = await fetchAPI(`/rooms/${id}/update/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiDeleteRoom(id) {
  const res = await fetchAPI(`/rooms/${id}/delete/`, { method: 'DELETE' });
  return { ok: res.ok };
}

// ========== BOOKINGS ==========

export async function apiGetBookings(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/bookings/${query ? '?' + query : ''}`);
  return await res.json();
}

export async function apiCreateBooking(data) {
  const res = await fetchAPI('/bookings/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiUpdateBooking(id, data) {
  const res = await fetchAPI(`/bookings/${id}/update/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== PAYMENTS ==========

export async function apiGetPayments() {
  const res = await fetchAPI('/payments/');
  return await res.json();
}

export async function apiCreatePayment(data) {
  const res = await fetchAPI('/bookings/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function apiCreateRazorpayOrder(data) {
  const res = await fetchAPI('/payments/create-order/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function apiVerifyRazorpayPayment(data) {
  const res = await fetchAPI('/payments/verify/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return await res.json();
}

// ========== USERS & MANAGERS ==========

export async function apiGetUsers(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/auth/users/${query ? '?' + query : ''}`);
  return await res.json();
}

export async function apiCreateManager(data) {
  const res = await fetchAPI('/auth/users/create-manager/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiUpdateUserRole(userId, data) {
  const res = await fetchAPI(`/auth/users/${userId}/role/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== PERMISSIONS ==========

export async function apiGetPermissions() {
  const res = await fetchAPI('/permissions/');
  return await res.json();
}

export async function apiSetPermissions(managerId, permissions) {
  const res = await fetchAPI('/permissions/set/', {
    method: 'POST',
    body: JSON.stringify({ manager_id: managerId, permissions }),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== ANALYTICS ==========

export async function apiGetAnalytics() {
  const res = await fetchAPI('/analytics/');
  return await res.json();
}

// ========== COUPONS ==========

export async function apiValidateCoupon(code) {
  const res = await fetchAPI('/payments/coupons/validate/', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiGetCoupons() {
  const res = await fetchAPI('/payments/coupons/');
  return await res.json();
}

export async function apiCreateCoupon(data) {
  const res = await fetchAPI('/payments/coupons/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== REVIEWS ==========

export async function apiGetReviews(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/payments/reviews/${query ? '?' + query : ''}`);
  return await res.json();
}

export async function apiCreateReview(data) {
  const res = await fetchAPI('/payments/reviews/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== CONTACT MESSAGES ==========

export async function apiGetContacts(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/contact/${query ? '?' + query : ''}`);
  return await res.json();
}

export async function apiSubmitContact(data) {
  const res = await fetchAPI('/contact/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function apiUpdateContact(id, data) {
  const res = await fetchAPI(`/contact/${id}/update/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}

// ========== NOTIFICATIONS ==========

export async function apiGetNotifications(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetchAPI(`/auth/notifications/${query ? '?' + query : ''}`);
  return await res.json();
}

export async function apiMarkNotificationRead(id) {
  const res = await fetchAPI(`/auth/notifications/${id}/read/`, { method: 'PUT' });
  return await res.json();
}

export async function apiMarkAllNotificationsRead() {
  const res = await fetchAPI('/auth/notifications/read-all/', { method: 'PUT' });
  return await res.json();
}
