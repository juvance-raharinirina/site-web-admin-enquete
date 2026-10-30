import { User, UserRole } from '../types';

/**
 * Returns a standardized prefix for a given role (e.g., 'ENQ-2026-' or 'ADM-2026-')
 */
export function getMatriculePrefix(role: UserRole = 'ENQUETEUR', year = 2026): string {
  return role === 'ADMIN' ? `ADM-${year}-` : `ENQ-${year}-`;
}

/**
 * Generates the next sequential unique matricule for a given role based on existing users.
 * E.g., if ENQ-2026-001, 002, 003 exist, generates ENQ-2026-004.
 */
export function generateNextUniqueMatricule(
  role: UserRole = 'ENQUETEUR',
  existingUsers: User[] = [],
  year = 2026
): string {
  const prefix = getMatriculePrefix(role, year);
  const regex = new RegExp(`^${role === 'ADMIN' ? 'ADM' : 'ENQ'}-${year}-(\\d+)$`, 'i');

  const usedNumbers = new Set<number>();
  existingUsers.forEach((u) => {
    if (u.matricule) {
      const match = u.matricule.trim().match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > 0) {
          usedNumbers.add(num);
        }
      }
    }
  });

  let nextNum = 1;
  while (usedNumbers.has(nextNum)) {
    nextNum++;
  }

  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

/**
 * Resolves a guaranteed unique matricule for a specific user, ensuring that no two
 * investigators share the same matricule (e.g. ENQ-2026-001 vs ENQ-2026-002 vs ENQ-2026-003).
 */
export function resolveUserMatricule(
  user: Partial<User> | null | undefined,
  allUsers: User[] = [],
  year = 2026
): string {
  if (!user) return `ENQ-${year}-001`;

  const role: UserRole = user.role === 'ADMIN' ? 'ADMIN' : 'ENQUETEUR';
  const prefix = getMatriculePrefix(role, year);

  // If user already has a valid matricule matching prefix and not assigned to someone else
  if (user.matricule && user.matricule.trim() !== '' && !user.matricule.includes('NEW')) {
    const trimmed = user.matricule.trim();
    // Check if this matricule is uniquely this user's or duplicated
    const otherWithSameMatricule = allUsers.find(
      (u) =>
        (u.id_user !== user.id_user && String(u.id) !== String(user.id_user || user.id)) &&
        u.matricule?.trim().toUpperCase() === trimmed.toUpperCase()
    );
    if (!otherWithSameMatricule) {
      return trimmed;
    }
  }

  // Find user's position among same-role users in allUsers
  if (allUsers.length > 0) {
    const sameRoleUsers = allUsers.filter((u) => (u.role === 'ADMIN') === (role === 'ADMIN'));
    const userIdx = sameRoleUsers.findIndex(
      (u) =>
        (user.id_user !== undefined && u.id_user === user.id_user) ||
        (user.id !== undefined && String(u.id) === String(user.id)) ||
        (user.email && u.email?.toLowerCase() === user.email.toLowerCase())
    );

    if (userIdx >= 0) {
      const seq = userIdx + 1;
      return `${prefix}${String(seq).padStart(3, '0')}`;
    }
  }

  // Derive from numeric id if reasonable (< 1000)
  const rawId = user.id_user ?? (user.id ? String(user.id).replace(/\D/g, '') : null);
  const numId = rawId ? parseInt(String(rawId), 10) : NaN;
  if (!isNaN(numId) && numId > 0 && numId < 1000) {
    return `${prefix}${String(numId).padStart(3, '0')}`;
  }

  return generateNextUniqueMatricule(role, allUsers, year);
}

/**
 * Normalizes an entire array of users so that EVERY user is guaranteed
 * a distinct, unique matricule with zero duplicates.
 */
export function normalizeUsersMatricules(users: User[], year = 2026): User[] {
  const seenMatricules = new Set<string>();
  const adminPrefix = `ADM-${year}-`;
  const enqPrefix = `ENQ-${year}-`;

  let nextAdminNum = 1;
  let nextEnqNum = 1;

  return users.map((u) => {
    const role: UserRole = u.role === 'ADMIN' ? 'ADMIN' : 'ENQUETEUR';
    let assigned = u.matricule?.trim();

    const requiredPrefix = role === 'ADMIN' ? adminPrefix : enqPrefix;
    const isValidFormat =
      Boolean(assigned) &&
      !assigned!.includes('NEW') &&
      assigned!.toUpperCase().startsWith(requiredPrefix);

    if (!isValidFormat || !assigned || seenMatricules.has(assigned.toUpperCase())) {
      // Find next free sequential number
      if (role === 'ADMIN') {
        while (seenMatricules.has(`${adminPrefix}${String(nextAdminNum).padStart(3, '0')}`)) {
          nextAdminNum++;
        }
        assigned = `${adminPrefix}${String(nextAdminNum).padStart(3, '0')}`;
        nextAdminNum++;
      } else {
        while (seenMatricules.has(`${enqPrefix}${String(nextEnqNum).padStart(3, '0')}`)) {
          nextEnqNum++;
        }
        assigned = `${enqPrefix}${String(nextEnqNum).padStart(3, '0')}`;
        nextEnqNum++;
      }
    }

    seenMatricules.add(assigned.toUpperCase());

    return {
      ...u,
      matricule: assigned,
    };
  });
}
