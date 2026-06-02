import { DonationService } from "../src/services/donation.service";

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

describe("DonationService", () => {
  let service: DonationService;

  const mockDonationRecord = (overrides: Record<string, any> = {}) => ({
    id: mockUUID(),
    donor_id: mockUUID(),
    title: "Winter clothes bundle",
    description: "Warm jackets and sweaters for cold weather",
    category: "clothing",
    location: "Addis Ababa",
    image_url: null,
    status: "pending",
    created_at: mockDate,
    updated_at: mockDate,
    ...overrides,
  });

  const buildMockQuery = () => {
    const query: any = {
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      single: jest.fn(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
    };
    return query;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new DonationService();
  });

  describe("createDonation", () => {
    it("should create a donation and publish event", async () => {
      const input = {
        donor_id: mockUUID(),
        title: "Winter clothes bundle",
        description: "Warm jackets for cold weather",
        category: "clothing",
        location: "Addis Ababa",
      };
      const expectedRecord = mockDonationRecord(input);

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedRecord, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createDonation(input);

      expect(supabase.from).toHaveBeenCalledWith("donations");
      expect(query.insert).toHaveBeenCalledWith({
        ...input,
        status: "pending",
      });
      expect(result).toEqual(expectedRecord);
      expect(mockPublishEvent).toHaveBeenCalledWith("donation.created", {
        donationId: expectedRecord.id,
        donorId: expectedRecord.donor_id,
        title: expectedRecord.title,
        category: expectedRecord.category,
        status: expectedRecord.status,
        timestamp: expect.any(String),
      });
    });

    it("should create donation with explicit status", async () => {
      const input = {
        donor_id: mockUUID(),
        title: "Books",
        description: "Educational books",
        category: "education",
        location: "Bahir Dar",
        status: "available" as const,
      };
      const expectedRecord = mockDonationRecord({ ...input, status: "available" });

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedRecord, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createDonation(input);

      expect(query.insert).toHaveBeenCalledWith({
        ...input,
        status: "available",
      });
      expect(result.status).toBe("available");
    });

    it("should throw error on Supabase insert failure", async () => {
      const input = {
        donor_id: mockUUID(),
        title: "Test",
        description: "Test description",
        category: "other",
        location: "Test",
      };

      const query = buildMockQuery();
      query.single.mockResolvedValue({
        data: null,
        error: new Error("Database constraint violation"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.createDonation(input)).rejects.toThrow(
        "Database constraint violation"
      );
    });
  });

  describe("getDonations", () => {
    it("should return all donations without filters", async () => {
      const records = [mockDonationRecord(), mockDonationRecord()];
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: records, error: null });

      const result = await service.getDonations();

      expect(supabase.from).toHaveBeenCalledWith("donations");
      expect(result).toEqual(records);
      expect(result).toHaveLength(2);
    });

    it("should filter by status", async () => {
      const record = mockDonationRecord({ status: "available" });
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getDonations({ status: "available" });

      expect(query.eq).toHaveBeenCalledWith("status", "available");
      expect(result).toEqual([record]);
    });

    it("should filter by category", async () => {
      const record = mockDonationRecord({ category: "food" });
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getDonations({ category: "food" });

      expect(query.eq).toHaveBeenCalledWith("category", "food");
      expect(result).toEqual([record]);
    });

    it("should filter by donor_id", async () => {
      const donorId = mockUUID();
      const record = mockDonationRecord({ donor_id: donorId });
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [record], error: null });

      const result = await service.getDonations({ donor_id: donorId });

      expect(query.eq).toHaveBeenCalledWith("donor_id", donorId);
      expect(result).toEqual([record]);
    });

    it("should order by created_at descending", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [], error: null });

      await service.getDonations();

      expect(query.order).toHaveBeenCalledWith("created_at", { ascending: false });
    });

    it("should return empty array when no donations", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [], error: null });

      const result = await service.getDonations();

      expect(result).toEqual([]);
    });
  });

  describe("getDonationById", () => {
    it("should return a donation by ID", async () => {
      const id = mockUUID();
      const record = mockDonationRecord({ id });
      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: record, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.getDonationById(id);

      expect(query.eq).toHaveBeenCalledWith("id", id);
      expect(result).toEqual(record);
    });

    it("should return null for non-existent ID", async () => {
      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: null, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.getDonationById(mockUUID());

      expect(result).toBeNull();
    });
  });

  describe("updateDonation", () => {
    it("should update donation and publish status change", async () => {
      const id = mockUUID();
      const oldRecord = mockDonationRecord({ id, status: "pending" });
      const updatedRecord = { ...oldRecord, status: "available", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });
      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateDonation(id, { status: "available" });

      expect(updateQuery.update).toHaveBeenCalledWith({
        status: "available",
        updated_at: expect.any(String),
      });
      expect(result).toEqual(updatedRecord);
      expect(mockPublishEvent).toHaveBeenCalledWith("donation.status.changed", {
        donationId: id,
        oldStatus: "pending",
        newStatus: "available",
        timestamp: expect.any(String),
      });
    });

    it("should update without publishing event when status unchanged", async () => {
      const id = mockUUID();
      const oldRecord = mockDonationRecord({ id, title: "Original title", status: "pending" });
      const updatedRecord = { ...oldRecord, title: "Updated title", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });
      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateDonation(id, { title: "Updated title" });

      expect(result.title).toBe("Updated title");
      expect(mockPublishEvent).not.toHaveBeenCalledWith(
        "donation.status.changed",
        expect.anything()
      );
    });

    it("should handle claimed status transition", async () => {
      const id = mockUUID();
      const oldRecord = mockDonationRecord({ id, status: "available" });
      const updatedRecord = { ...oldRecord, status: "claimed", updated_at: mockDate };

      const selectQuery = buildMockQuery();
      selectQuery.single.mockResolvedValue({ data: oldRecord, error: null });
      const updateQuery = buildMockQuery();
      updateQuery.single.mockResolvedValue({ data: updatedRecord, error: null });

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(selectQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.updateDonation(id, { status: "claimed" });

      expect(result.status).toBe("claimed");
      expect(mockPublishEvent).toHaveBeenCalledWith("donation.status.changed", {
        donationId: id,
        oldStatus: "available",
        newStatus: "claimed",
        timestamp: expect.any(String),
      });
    });

    it("should throw error when donation not found", async () => {
      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: null, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(
        service.updateDonation(mockUUID(), { status: "completed" })
      ).rejects.toThrow("Donation not found");
    });

    it("should throw error on update failure", async () => {
      const id = mockUUID();
      const oldRecord = mockDonationRecord({ id });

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

      await expect(
        service.updateDonation(id, { status: "rejected" })
      ).rejects.toThrow("Update failed");
    });
  });

  describe("deleteDonation", () => {
    it("should delete donation and publish event", async () => {
      const id = mockUUID();
      const query = buildMockQuery();
      query.eq = jest.fn().mockResolvedValue({ error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await service.deleteDonation(id);

      expect(query.delete).toHaveBeenCalled();
      expect(query.eq).toHaveBeenCalledWith("id", id);
      expect(mockPublishEvent).toHaveBeenCalledWith("donation.deleted", {
        donationId: id,
        timestamp: expect.any(String),
      });
    });

    it("should throw error on delete failure", async () => {
      const id = mockUUID();
      const query = buildMockQuery();
      query.eq = jest.fn().mockResolvedValue({
        error: new Error("Delete failed: foreign key constraint"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.deleteDonation(id)).rejects.toThrow(
        "Delete failed: foreign key constraint"
      );
    });

    it("should succeed when deleting non-existent record", async () => {
      const id = mockUUID();
      const query = buildMockQuery();
      query.eq = jest.fn().mockResolvedValue({ error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.deleteDonation(id)).resolves.not.toThrow();

      expect(mockPublishEvent).toHaveBeenCalledWith("donation.deleted", {
        donationId: id,
        timestamp: expect.any(String),
      });
    });
  });
});
