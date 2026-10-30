/**
 * HuyCom - Admin User Management Logic
 */

let currentPage = 0;
const pageSize = 10;
let totalPages = 1;
let searchTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAdmin()) {
    Toast.error('Bạn cần quyền Quản trị viên (ADMIN) để truy cập trang này');
    setTimeout(() => {
      window.location.href = '/pages/login.html?redirect=/admin/users.html';
    }, 1200);
    return;
  }

  initFilters();
  loadUsers();
});

function initFilters() {
  const searchInput = document.getElementById('search-keyword');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentPage = 0;
        loadUsers();
      }, 350);
    });
  }

  const roleSelect = document.getElementById('filter-role');
  if (roleSelect) {
    roleSelect.addEventListener('change', () => {
      currentPage = 0;
      loadUsers();
    });
  }
}

async function loadUsers() {
  const tbody = document.getElementById('users-table-body');
  if (!tbody) return;

  const keyword = document.getElementById('search-keyword')?.value.trim() || '';
  const role = document.getElementById('filter-role')?.value.trim() || '';

  tbody.innerHTML = `
    <tr>
      <td colspan="7" class="p-8 text-center text-xs text-outline">
        <div class="flex items-center justify-center gap-2">
          <span class="material-symbols-outlined animate-spin text-electric-blue">progress_activity</span>
          <span>Đang tải danh sách người dùng...</span>
        </div>
      </td>
    </tr>
  `;

  try {
    const pageData = await AdminAPI.getUsers({
      keyword,
      role,
      page: currentPage,
      size: pageSize,
      sortBy: 'id',
      direction: 'desc'
    });

    const content = pageData?.content || [];
    totalPages = pageData?.totalPages || 1;
    const totalElements = pageData?.totalElements || 0;

    const countElem = document.getElementById('total-users-count');
    if (countElem) {
      countElem.textContent = `Tổng số: ${totalElements} người dùng`;
    }

    if (content.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="p-8 text-center text-xs text-outline">
            Không tìm thấy người dùng nào phù hợp.
          </td>
        </tr>
      `;
      renderPagination(0, 0);
      return;
    }

    const currentUsername = AuthService.getUser()?.username;

    tbody.innerHTML = content.map(user => {
      const isCurrent = currentUsername && user.username && (currentUsername.toLowerCase() === user.username.toLowerCase());
      const roleStr = (user.roleName || 'CUSTOMER').replace('ROLE_', '');
      const isAdmin = roleStr.toUpperCase() === 'ADMIN';
      const isActive = user.active !== false;

      const roleBadge = isAdmin
        ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-neon-purple/10 text-neon-purple border border-neon-purple/20">ADMIN</span>'
        : '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/10 text-blue-600 border border-blue-500/20">CUSTOMER</span>';

      const statusBadge = isActive
        ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">Hoạt động</span>'
        : '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-600 border border-red-500/20">Đã khóa</span>';

      const initial = (user.fullName || user.username || 'U').charAt(0).toUpperCase();

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="p-3.5 font-bold text-outline text-xs">#${user.id}</td>
          
          <td class="p-3.5">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-electric-blue to-neon-purple text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                ${initial}
              </div>
              <div>
                <p class="font-bold text-on-surface text-xs sm:text-sm flex items-center gap-1.5">
                  <span>${FormatUtil.escapeHtml(user.fullName || user.username)}</span>
                  ${isCurrent ? '<span class="text-[9px] px-1.5 py-0.2 bg-electric-blue/15 text-electric-blue rounded font-extrabold">BẠN</span>' : ''}
                </p>
                <p class="text-[11px] text-outline">@${FormatUtil.escapeHtml(user.username)}</p>
              </div>
            </div>
          </td>

          <td class="p-3.5">
            <p class="font-medium text-xs text-on-surface">${FormatUtil.escapeHtml(user.email || 'N/A')}</p>
            <p class="text-[11px] text-outline">${FormatUtil.escapeHtml(user.phone || 'Chưa cập nhật')}</p>
          </td>

          <td class="p-3.5">${roleBadge}</td>

          <td class="p-3.5">${statusBadge}</td>

          <td class="p-3.5 text-xs text-outline">${FormatUtil.formatDate(user.createdAt || new Date())}</td>

          <td class="p-3.5 text-right">
            <div class="flex items-center justify-end gap-1.5">
              ${isCurrent ? `
                <span class="text-[11px] text-outline italic">Tài khoản hiện tại</span>
              ` : `
                <!-- Nút Đổi Role -->
                <button onclick="handleChangeRole(${user.id}, '${roleStr}')" title="Thay đổi quyền" class="p-1.5 rounded-lg bg-surface-container hover:bg-neon-purple/10 hover:text-neon-purple text-outline transition-colors">
                  <span class="material-symbols-outlined text-base">admin_panel_settings</span>
                </button>

                <!-- Nút Khóa / Mở khóa -->
                <button onclick="handleToggleStatus(${user.id}, ${isActive})" title="${isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}" class="p-1.5 rounded-lg ${isActive ? 'bg-surface-container hover:bg-red-500/10 hover:text-red-500 text-outline' : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'} transition-colors">
                  <span class="material-symbols-outlined text-base">${isActive ? 'lock' : 'lock_open'}</span>
                </button>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    renderPagination(totalElements, totalPages);
  } catch (err) {
    console.error('Error fetching users:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-6 text-center text-xs text-red-500">
          Không thể tải dữ liệu người dùng: ${err.message || 'Lỗi server'}
        </td>
      </tr>
    `;
  }
}

function renderPagination(totalElements, pages) {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  if (pages <= 1) {
    container.innerHTML = `<span class="text-xs text-outline">Hiển thị tất cả kết quả</span>`;
    return;
  }

  container.innerHTML = `
    <span class="text-xs text-outline">
      Trang <strong>${currentPage + 1}</strong> / <strong>${pages}</strong>
    </span>
    <div class="flex items-center gap-1.5">
      <button onclick="changePage(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-subtle text-xs font-semibold hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        Trước
      </button>
      <button onclick="changePage(${currentPage + 1})" ${currentPage >= pages - 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-subtle text-xs font-semibold hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        Sau
      </button>
    </div>
  `;
}

window.changePage = function(page) {
  if (page < 0 || page >= totalPages) return;
  currentPage = page;
  loadUsers();
};

window.handleToggleStatus = async function(userId, currentActive) {
  const actionText = currentActive ? 'KHÓA' : 'MỞ KHÓA';
  if (!confirm(`Bạn có chắc chắn muốn ${actionText} tài khoản này?`)) return;

  try {
    const res = await AdminAPI.updateUserStatus(userId, !currentActive);
    Toast.success(res.message || 'Cập nhật trạng thái người dùng thành công');
    loadUsers();
  } catch (err) {
    Toast.error(err.message || 'Không thể cập nhật trạng thái');
  }
};

window.handleChangeRole = async function(userId, currentRole) {
  const newRole = currentRole.toUpperCase() === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
  const roleDisplay = newRole === 'ADMIN' ? 'Quản trị viên (ADMIN)' : 'Khách hàng (CUSTOMER)';

  if (!confirm(`Bạn có muốn thay đổi quyền người dùng này thành "${roleDisplay}"?`)) return;

  try {
    await AdminAPI.updateUserRole(userId, newRole);
    Toast.success(`Đã cập nhật quyền thành công sang ${roleDisplay}`);
    loadUsers();
  } catch (err) {
    Toast.error(err.message || 'Không thể đổi phân quyền');
  }
};
