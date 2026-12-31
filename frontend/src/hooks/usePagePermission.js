import { useAuth } from "../context/AuthContext";

/**
 * const { canEdit, canDelete } = usePagePermission("Products");
 * <button disabled={!canEdit}>Add Product</button>
 * <button disabled={!canDelete}>Delete</button>
 *
 * rank: 0 no access, 1 read only, 2 write, 3 full
 */
export default function usePagePermission(page) {
  const { role, getPageAccess } = useAuth();
  const rank = getPageAccess(page);

  return {
    rank,
    canView: rank >= 1,
    canEdit: rank >= 2,
    canDelete: rank >= 3,
    isReadOnly: rank === 1,
    isAdmin: role === "ADMIN",
  };
}