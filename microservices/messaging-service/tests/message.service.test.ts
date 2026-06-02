import { MessageService } from "../src/services/message.service";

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

describe("MessageService", () => {
  let service: MessageService;

  const mockMessage = (overrides = {}) => ({
    id: mockUUID(),
    sender_id: mockUUID(),
    receiver_id: mockUUID(),
    content: "Hello, I am interested in your donation",
    read: false,
    campaign_id: null,
    donation_id: null,
    created_at: mockDate,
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
    service = new MessageService();
  });

  describe("createMessage", () => {
    it("should create a message and publish event", async () => {
      const input = {
        sender_id: mockUUID(),
        receiver_id: mockUUID(),
        content: "Hello, I am interested in your donation",
      };
      const expectedMessage = mockMessage(input);

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedMessage, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createMessage(input);

      expect(supabase.from).toHaveBeenCalledWith("messages");
      expect(query.insert).toHaveBeenCalledWith({
        campaign_id: null,
        donation_id: null,
        sender_id: input.sender_id,
        receiver_id: input.receiver_id,
        content: input.content,
        read: false,
      });
      expect(result).toEqual(expectedMessage);
      expect(mockPublishEvent).toHaveBeenCalledWith("message.sent", {
        messageId: expectedMessage.id,
        senderId: expectedMessage.sender_id,
        receiverId: expectedMessage.receiver_id,
        donationId: expectedMessage.donation_id,
        campaignId: expectedMessage.campaign_id,
        timestamp: expect.any(String),
      });
    });

    it("should create a message linked to a campaign", async () => {
      const campaignId = mockUUID();
      const input = {
        sender_id: mockUUID(),
        receiver_id: mockUUID(),
        content: "Campaign inquiry",
        campaign_id: campaignId,
      };
      const expectedMessage = mockMessage({ ...input, campaign_id: campaignId });

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedMessage, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createMessage(input);

      expect(query.insert).toHaveBeenCalledWith(
        expect.objectContaining({ campaign_id: campaignId })
      );
      expect(result.campaign_id).toBe(campaignId);
    });

    it("should create a message linked to a donation", async () => {
      const donationId = mockUUID();
      const input = {
        sender_id: mockUUID(),
        receiver_id: mockUUID(),
        content: "Donation inquiry",
        donation_id: donationId,
      };
      const expectedMessage = mockMessage({ ...input, donation_id: donationId });

      const query = buildMockQuery();
      query.single.mockResolvedValue({ data: expectedMessage, error: null });
      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.createMessage(input);

      expect(query.insert).toHaveBeenCalledWith(
        expect.objectContaining({ donation_id: donationId })
      );
      expect(result.donation_id).toBe(donationId);
    });

    it("should throw error on Supabase insert failure", async () => {
      const input = {
        sender_id: mockUUID(),
        receiver_id: mockUUID(),
        content: "Hello",
      };

      const query = buildMockQuery();
      query.single.mockResolvedValue({
        data: null,
        error: new Error("Foreign key violation"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.createMessage(input)).rejects.toThrow(
        "Foreign key violation"
      );
    });
  });

  describe("getMessages", () => {
    it("should return all messages without filters", async () => {
      const messages = [mockMessage(), mockMessage()];

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: messages, error: null });

      const result = await service.getMessages();

      expect(supabase.from).toHaveBeenCalledWith("messages");
      expect(result).toEqual(messages);
      expect(result).toHaveLength(2);
    });

    it("should filter by sender_id", async () => {
      const senderId = mockUUID();
      const message = mockMessage({ sender_id: senderId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [message], error: null });

      const result = await service.getMessages({ sender_id: senderId });

      expect(query.eq).toHaveBeenCalledWith("sender_id", senderId);
      expect(result).toEqual([message]);
    });

    it("should filter by receiver_id", async () => {
      const receiverId = mockUUID();
      const message = mockMessage({ receiver_id: receiverId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [message], error: null });

      const result = await service.getMessages({ receiver_id: receiverId });

      expect(query.eq).toHaveBeenCalledWith("receiver_id", receiverId);
      expect(result).toEqual([message]);
    });

    it("should filter by donation_id", async () => {
      const donationId = mockUUID();
      const message = mockMessage({ donation_id: donationId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [message], error: null });

      const result = await service.getMessages({ donation_id: donationId });

      expect(query.eq).toHaveBeenCalledWith("donation_id", donationId);
      expect(result).toEqual([message]);
    });

    it("should filter by campaign_id", async () => {
      const campaignId = mockUUID();
      const message = mockMessage({ campaign_id: campaignId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [message], error: null });

      const result = await service.getMessages({ campaign_id: campaignId });

      expect(query.eq).toHaveBeenCalledWith("campaign_id", campaignId);
      expect(result).toEqual([message]);
    });

    it("should apply multiple filters simultaneously", async () => {
      const senderId = mockUUID();
      const receiverId = mockUUID();
      const message = mockMessage({ sender_id: senderId, receiver_id: receiverId });

      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [message], error: null });

      const result = await service.getMessages({
        sender_id: senderId,
        receiver_id: receiverId,
      });

      expect(query.eq).toHaveBeenCalledWith("sender_id", senderId);
      expect(query.eq).toHaveBeenCalledWith("receiver_id", receiverId);
      expect(result).toEqual([message]);
    });

    it("should order by created_at ascending", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [], error: null });

      await service.getMessages();

      expect(query.order).toHaveBeenCalledWith("created_at", { ascending: true });
    });

    it("should return empty array when no messages", async () => {
      const query = buildMockQuery();
      (supabase.from as jest.Mock).mockReturnValue(query);
      query.order = jest.fn().mockResolvedValue({ data: [], error: null });

      const result = await service.getMessages();

      expect(result).toEqual([]);
    });
  });

  describe("markAsRead", () => {
    it("should mark message as read and publish event", async () => {
      const id = mockUUID();
      const unreadMessage = mockMessage({ id, read: false });
      const readMessage = { ...unreadMessage, read: true };

      const query = buildMockQuery();
      query.single
        .mockResolvedValueOnce({ data: readMessage, error: null });

      (supabase.from as jest.Mock).mockReturnValue(query);

      const result = await service.markAsRead(id);

      expect(query.update).toHaveBeenCalledWith({ read: true });
      expect(query.eq).toHaveBeenCalledWith("id", id);
      expect(result).toEqual(readMessage);
      expect(mockPublishEvent).toHaveBeenCalledWith("message.read", {
        messageId: id,
        timestamp: expect.any(String),
      });
    });

    it("should throw error on database failure", async () => {
      const query = buildMockQuery();
      query.single.mockResolvedValue({
        data: null,
        error: new Error("Message not found"),
      });
      (supabase.from as jest.Mock).mockReturnValue(query);

      await expect(service.markAsRead(mockUUID())).rejects.toThrow(
        "Message not found"
      );
    });
  });
});
