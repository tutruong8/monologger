import { auth } from "@/auth/auth-config";
import { getUserByGithubId } from "@/model/usersModel";
import { createHttpError } from "@/lib/httpError";

export async function getCurrentUser() {
  const session = await auth();
  
  if (!session?.user?.githubId) {
    throw createHttpError(401, "Please log in to continue.");
  }

  const user = await getUserByGithubId(session.user.githubId);
  if (!user) {
    throw createHttpError(401, "Please log in to continue.");
  }
  return user;
}
