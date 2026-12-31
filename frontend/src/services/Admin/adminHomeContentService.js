import api from "../auth/api";

export function saveHomeContentSection(section, items) {
  return api.put(`/admin/home-content/${section}`, { items });
}

export default { saveHomeContentSection };