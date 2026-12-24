"use server";

import type { ApiResponse } from "@/shared";
import { serverFetch } from "@/shared/api/axios/serverFetch";
import type { UserProfileDetails } from "../types";

// Public endpoint: serverFetch attaches the token automatically when the user is logged in.
export const getUserDetails = async (id: number) => {
  return serverFetch<ApiResponse<UserProfileDetails>>(`/user/${id}`, {
    method: "GET",
    next: { tags: ["user_details"] },
  });
};
