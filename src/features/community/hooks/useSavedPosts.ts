import { useQuery } from "@tanstack/react-query";
import { getSavedPosts } from "../api/communityApiClient";

export const savedPostsKey = ["community-saved-posts"];

export function useSavedPosts() {
  return useQuery({ queryKey: savedPostsKey, queryFn: getSavedPosts });
}
