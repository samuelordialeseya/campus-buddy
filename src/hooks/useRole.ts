import { useApp } from '../context/useApp'

export function useRole() {
  const { role } = useApp()

  return {
    role,
    isRep: role === 'rep',
    isOfficer: role === 'rep' || role === 'officer',
    /** Can create/post homework, announcements, reminders, files, calendar events */
    canPost: role === 'rep' || role === 'officer',
    /** Can manage member roles */
    canManageRoles: role === 'rep',
  }
}
