// Stub service for backups - to be fully implemented
export const backupsService = {
  async findAll(params?: any) {
    return { data: [], total: 0, page: 1, limit: 20 };
  },
  async create(data?: any) {
    return { id: '1', type: 'full', status: 'pending', createdAt: new Date().toISOString() };
  },
  async restore(id: string) {
    return { success: true };
  },
  async download(id: string) {
    return '#';
  },
};

export default backupsService;
