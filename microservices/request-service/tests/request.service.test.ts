import { RequestService } from "../src/services/request.service";

jest.mock("../src/config/database", () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockPublishEvent = jest.fn();
jest.mock("../src/config/messaging", () => ({
  publishEvent: (...args: any[]) => mockPublishEvent(...args),
}));

jest.mock("../src/utils/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

import { supabase } from "../src/config/database";

const mockUUID = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
  const r = (Math.random() * 16) | 0;
  return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
});

const mockDate = "2025-01-15T10:00:00.000Z";

describe("RequestService", () => {
  let service: RequestService;

  const mockRequestRecord = (overrides = {}) => ({
    id: mockUUID(),
    donation_id: mockUUID(),
    recipient_id: mockUUID(),
    message: "I need this donation please",
    status: "pending",
    created_at: mockDate,
    updated_at: mockDate,
    ...overrides,
  });

  const buildMockQuery = () => {
    const chain: any = jest.fn();
    const query: any = {
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      single: jest.fn(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      then: undefined,
    };
    return query;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RequestService();
  });

  describe("createRequest", () => {
    it("should create a request and publish event", async () => {
      const input = {
        donation_id: mockUUID(),
        recipient_id: mockUUID(),
        message: "I need this donation please",
      };
      const expectedRecord = mockRequestRecord(input);

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedRecord, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createRequest(input);

      expect(supabase.from).toHaveBeenCalledWith("requests");
      expect(query.insert).toHaveBeenCalledWith({
        donation_id: input.donation_id,
        recipient_id: input.recipient_id,
        message: input.message,
        status: "pending",
      });
      expect(result).toEqual(expectedRecord);
      expect(mockPublishEvent).toHaveBeenCalledWith("request.created", {
        requestId: expectedRecord.id,
        donationId: expectedRecord.donation_id,
        recipientId: expectedRecord.recipient_id,
        status: expectedRecord.status,
        timestamp: expect.any(String),
      });
    });

    it("should create request with custom status", async () => {
      const input = {
        donation_id: mockUUID(),
        recipient_id: mockUUID(),
        message: "Urgent request",
        status: "approved" as const,
      };
      const expectedRecord = mockRequestRecord({ ...input, status: "approved" });

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedRecord, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createRequest(input);

      expect(query.insert).toHaveBeenCalledWith({
        donation_id: input.donation_id,
        recipient_id: input.recipient_id,
        message: input.message,
        status: "approved",
      });
      expect(result.status).toBe("approved");
    });

    it("should throw error when Supabase insert fails", async () => {
      const input = {
        donation_id: mockUUID(),
        recipient_id: mockUUID(),
        message: "Test",
      };

      const query = buildMockQuery();
      query.single.mockResolvedValue({
        data: null,
        error: new Error("Database constraint violation"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.createRequest(input)).rejects.toThrow(
        "Database constraint violation"
      );
    });
  });

  describe("getRequests", () => {
    it("should return all requests without filters", async () => {
      const records = [mockRequestRecord(), mockRequestRecord()];

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      const selectMock = jest.fn().mockResolvedValue({ data: records, error: null });
      query.select.mockReturnValue({ order: jest.fn().mockResolvedValue({ data: records, error: null }) });

      const mockOrder = jest.fn().mockResolvedValue({ data: records, error: null });
      query.order = mockOrder;

      const result = await service.getRequests();

      expect(supabase.from).toHaveBeenCalledWith("requests");
      expect(result).toEqual(records);
      expect(result).toHaveLength(2);
    });

    it("should filter by donation_id", async () => {
      const donationId = mockUUID();
      const record = mockRequestRecord({ donation_id: donationId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getRequests({ donation_id: donationId });

      expect(query.eq).toHaveBeenCalledWith("donation_id", donationId);
      expect(result).toEqual([record]);
    });

    it("should filter by status", async () => {
      const record = mockRequestRecord({ status: "approved" });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getRequests({ status: "approved" });

      expect(query.eq).toHaveBeenCalledWith("status", "approved");
      expect(result).toEqual([record]);
    });

    it("should filter by recipient_id", async () => {
      const recipientId = mockUUID();
      const record = mockRequestRecord({ recipient_id: recipientId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getRequests({ recipient_id: recipientId });

      expect(query.eq).toHaveBeenCalledWith("recipient_id", recipientId);
      expect(result).toEqual([record]);
    });

    it("should return empty array when no requests exist", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [], error: null });

      const result = await service.getRequests();

      expect(result).toEqual([]);
    });

    it("should order by created_at descending", async () => {
      const records = [mockRequestRecord()];
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: records, error: null });

      await service.getRequests();

      expect(query.order).toHaveBeenCalledWith("created_at", { ascending: false });
    });

    it("should throw error on Supabase failure", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({
        data: null,
        error: new Error("Database unavailable"),
      });

      await expect(service.getRequests()).rejects.toThrow("Database unavailable");
    });
  });

  describe("getRequestById", () => {
    it("should return a request by ID", async () => {
      const id = mockUUID();
      const record = mockRequestRecord({ id });

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: record, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.getRequestById(id);

      expect(supabase.from).toHaveBeenCalledWith("requests");
      expect(query.eq).toHaveBeenCalledWith("id", id);
      expect(result).toEqual(record);
    });

    it("should return null for non-existent ID", async () => {
      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: null, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.getRequestById(mockUUID());

      expect(result).toBeNull();
    });

    it("should throw error on database failure", async () => {
      const query = buildMockQuery();
      query.single.mockResolvedValue({
        data: null,
        error: new Error("Connection failed"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.getRequestById(mockUUID())).rejects.toThrow(
        "Connection failed"
      );
    });
  });

  describe("updateRequest", () => {
    it("should update request and publish status change event", async () => {
      const id = mockUUID();
      const oldRecord = mockRequestRecord({ id, status: "pending" });
      const updatedRecord = { ...oldRecord, status: "approved", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });

      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateRequest(id, { status: "approved" });

      expect(updateQuery.update).toHaveBeenCalledWith({
        status: "approved",
        updated_at: expect.any(String),
      });
      expect(result).toEqual(updatedRecord);
      expect(mockPublishEvent).toHaveBeenCalledWith("request.status.changed", {
        requestId: id,
        oldStatus: "pending",
        newStatus: "approved",
        timestamp: expect.any(String),
      });
    });

    it("should update message without publishing status event", async () => {
      const id = mockUUID();
      const oldRecord = mockRequestRecord({ id, status: "pending" });
      const updatedRecord = { ...oldRecord, message: "Updated message", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });

      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateRequest(id, { message: "Updated message" });

      expect(result.message).toBe("Updated message");
      expect(mockPublishEvent).not.toHaveBeenCalledWith(
        "request.status.changed",
        expect.anything()
      );
    });

    it("should throw error when request not found", async () => {
      const id = mockUUID();

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: null, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.updateRequest(id, { status: "approved" })).rejects.toThrow(
        "Request not found"
      );
    });

    it("should throw error when update fails", async () => {
      const id = mockUUID();
      const oldRecord = mockRequestRecord({ id });

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });

      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({
        data: null,
        error: new Error("Update failed"),
      });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      await expect(service.updateRequest(id, { status: "rejected" })).rejects.toThrow(
        "Update failed"
      );
    });

    it("should handle status transition from pending to rejected", async () => {
      const id = mockUUID();
      const oldRecord = mockRequestRecord({ id, status: "pending" });
      const updatedRecord = { ...oldRecord, status: "rejected", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });

      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateRequest(id, { status: "rejected" });

      expect(result.status).toBe("rejected");
      expect(mockPublishEvent).toHaveBeenCalledWith("request.status.changed", {
        requestId: id,
        oldStatus: "pending",
        newStatus: "rejected",
        timestamp: expect.any(String),
      });
    });
  });
});
