import type { Recipe } from "@/entities/recipe";
import type { PlaceCategory, PlaceDiet } from "@/features/directory/types";
import type { Difficulty } from "@/features/recipes/api/types";

/** A published VegCom recipe that Broto found for the person. */
export interface SiteRecipe {
  slug: string;
  title: string;
  description: string;
  image: string | null;
  cookTime: string;
  difficulty: Difficulty;
}

/** A place from Explorar that Broto found for the person. */
export interface SitePlace {
  id: number;
  name: string;
  category: PlaceCategory;
  diet: PlaceDiet;
  address: string;
}

/** An event from Explorar that Broto found for the person. */
export interface SiteEvent {
  id: number;
  title: string;
  /** Next occurrence, at midnight UTC. */
  date: string;
  monthly: boolean;
  location: string;
}

export interface Metadata {
  recipes: Recipe[];
  /** Absent when no VegCom recipe was suggested, and on older replies. */
  siteRecipes?: SiteRecipe[];
  /** Absent when no place or event was suggested, and on older replies. */
  sitePlaces?: SitePlace[];
  siteEvents?: SiteEvent[];
  error: null | string;
  chatId: number;
  messageContent: string;
  chatTitle: string | null;
  /** Only on a reply that was just generated: the id it was saved with. */
  messageId?: number;
}

export type RecipeFeedbackRating = "UP" | "DOWN";

export type RecipeFeedbackReason =
  | "NOT_VEGAN"
  | "WRONG_QUANTITIES"
  | "CONFUSING_STEPS"
  | "NOT_WHAT_I_ASKED"
  | "OTHER";

export interface RecipeFeedback {
  recipeIndex: number;
  rating: RecipeFeedbackRating;
  reasons: RecipeFeedbackReason[];
  comment: string | null;
}

export interface SetRecipeFeedbackPayload {
  messageId: number;
  recipeIndex: number;
  rating: RecipeFeedbackRating;
  reasons?: RecipeFeedbackReason[];
  comment?: string;
}

export interface SendMessagePayload {
  title: string;
  topic: string;
}

export interface CreateChatResponseData {
  id: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  title: string;
  topic: string;
}

export interface LastMessage {
  id: number;
  chatId: number;
  role: Role;
  content: string;
  isRead: boolean;
  metadata: Metadata | null;
  createdAt: string;
  /** Sent with GET /chat/:id. */
  recipeFeedbacks?: RecipeFeedback[];
}

export interface GetChatsDataResponse extends CreateChatResponseData {
  lastMessage: LastMessage;
}

export interface GetChatsData {
  success: boolean;
  data: GetChatsDataResponse[];
}

export interface CreateChatResponse {
  success: boolean;
  data: CreateChatResponseData | CreateChatResponseData[];
}

export interface GetChatByIdDataResponse extends CreateChatResponseData {
  messages: LastMessage[];
}

export interface GetChatByIdResponse {
  success: boolean;
  data: GetChatByIdDataResponse;
}

export interface GetChatMessageDataPayload {
  chatId: number;
  role: Role;
  content: string;
}

export interface GetChatMessageDataResponse {
  id: number;
  chatId: number;
  role: Role;
  content: string;
  isRead: boolean;
  metadata: Metadata | null;
  createdAt: Date;
}

export interface GetChatMessageResponse {
  success: boolean;
  data: GetChatMessageDataResponse;
}

type Role = "assistant" | "user";
