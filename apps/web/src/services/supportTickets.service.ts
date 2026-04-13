// Stub service for support tickets - to be fully implemented
export const supportTicketsService = {
  async findAll(params?: any) {
    return { data: [], total: 0, page: 1, limit: 20 };
  },
  async create(data: any) {
    return { id: '1', ...data };
  },
};

export default supportTicketsService;
