// Stub service for layaway - to be fully implemented
export const layawayService = {
  async findAll(params?: any) {
    return { data: [], total: 0, page: 1, limit: 20 };
  },
  async create(data: any) {
    return { id: '1', ...data };
  },
};

export default layawayService;
