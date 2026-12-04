import { ScrollProgress } from "@/components/motion/scroll-progress";
import { AssistantWidget } from "@/components/store/assistant-widget";
import { CartDrawer } from "@/components/store/cart-drawer";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { auth } from "@/lib/auth";
import { getCategories } from "@/server/repositories/catalog";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  // Degrade gracefully when the database or auth secret is not configured, so a
  // misconfigured deploy renders an empty shell instead of throwing a 500.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let session: any = null;
  let categories: Awaited<ReturnType<typeof getCategories>> = [];

  try {
    [session, categories] = await Promise.all([
      auth() as Promise<any>,
      getCategories(),
    ]);
  } catch {
    session = null;
    categories = [];
  }

  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        loyaltyTier: session.user.loyaltyTier,
      }
    : null;

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <ScrollProgress />
      <SiteHeader
        user={user}
        categories={categories.map((category) => ({
          name: category.name,
          slug: category.slug,
          image: category.image,
          description: category.description,
        }))}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <AssistantWidget />
    </div>
  );
}
