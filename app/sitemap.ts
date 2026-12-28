import { getPosts } from "@/features/community/api/communityApi";
import {
  getPlaces,
  getUpcomingEvents,
} from "@/features/directory/api/queries/getDirectoryApiServer";
import { getRecipes } from "@/features/recipes/api/queries/getRecipesApiServer";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.vegcom.life";

  // Static routes configuration
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/recipes`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/curiosities`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  let dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const [recipesResponse, postsResponse, placesResponse, eventsResponse] =
      await Promise.allSettled([
        getRecipes(),
        getPosts({ limit: 100 }),
        getPlaces(),
        getUpcomingEvents(),
      ]);

    const dynamicRecipes: MetadataRoute.Sitemap =
      recipesResponse.status === "fulfilled" && recipesResponse.value.data
        ? recipesResponse.value.data.map((recipe) => ({
            url: `${baseUrl}/recipes/${recipe.slug || recipe.id}`,
            lastModified: new Date(recipe.createdAt || new Date()),
            changeFrequency: "weekly",
            priority: 0.8,
          }))
        : [];

    const dynamicPosts: MetadataRoute.Sitemap =
      postsResponse.status === "fulfilled" && postsResponse.value.data
        ? postsResponse.value.data.map((post) => ({
            url: `${baseUrl}/community/${post.id}/${post.slug}`,
            lastModified: new Date(post.postDate || new Date()),
            changeFrequency: "daily",
            priority: 0.7,
          }))
        : [];

    const dynamicPlaces: MetadataRoute.Sitemap =
      placesResponse.status === "fulfilled"
        ? placesResponse.value
            .filter((place) => place.status === "active")
            .map((place) => ({
              url: `${baseUrl}/explore/places/${place.id}`,
              lastModified: new Date(place.updatedAt),
              changeFrequency: "weekly",
              priority: 0.7,
            }))
        : [];

    const dynamicEvents: MetadataRoute.Sitemap =
      eventsResponse.status === "fulfilled"
        ? eventsResponse.value
            .filter((event) => event.status === "active")
            .map((event) => ({
              url: `${baseUrl}/explore/events/${event.id}`,
              lastModified: new Date(event.createdAt),
              changeFrequency: "weekly",
              priority: 0.6,
            }))
        : [];

    dynamicRoutes = [
      ...dynamicRecipes,
      ...dynamicPosts,
      ...dynamicPlaces,
      ...dynamicEvents,
    ];
  } catch (error) {
    console.error("Failed to generate dynamic sitemap routes:", error);
  }

  return [...staticRoutes, ...dynamicRoutes];
}
