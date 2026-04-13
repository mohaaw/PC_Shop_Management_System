// Stub service for customer quotes - to be fully implemented
export const customerQuotesService = {
  async findAll(params?: any) {
    return { data: [], total: 0, page: 1, limit: 20 };
  },
  async findOne(id: string) {
    return { id, customerId: '1', total: 0, status: 'pending', createdAt: new Date().toISOString() };
  },
  async sendEmail(id: string, email?: string) {
    return { success: true };
  },
  async convertToSale(id: string) {
    return { id: '1' };
  },
};

export default customerQuotesService;
