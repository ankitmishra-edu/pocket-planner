/**
 * Role definitions for the application
 */
export const Role = {
  SuperAdmin: 'SuperAdmin',
  Admin: 'Admin',
  Member: 'Member'
};

/**
 * Permission definitions
 * These are granular permissions that can be assigned to Members
 */
export const Permission = {
  // Task-related permissions
  ViewTasks: 'ViewTasks',
  CreateTasks: 'CreateTasks',
  EditTasks: 'EditTasks',
  DeleteTasks: 'DeleteTasks',
  AssignTasks: 'AssignTasks',
  
  // Project-related permissions
  ViewProjects: 'ViewProjects',
  CreateProjects: 'CreateProjects',
  EditProjects: 'EditProjects',
  DeleteProjects: 'DeleteProjects',
  
  // Dashboard-related permissions
  ViewDashboard: 'ViewDashboard',
  ExportReports: 'ExportReports',
  
  // Comment-related permissions
  AddComments: 'AddComments',
  EditComments: 'EditComments',
  DeleteComments: 'DeleteComments',
  
  // File-related permissions
  UploadFiles: 'UploadFiles',
  DownloadFiles: 'DownloadFiles',
  DeleteFiles: 'DeleteFiles'
};
