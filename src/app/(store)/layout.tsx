import { ScrollProgress } from "@/components/motion/scroll-progress";
import { AssistantWidget } from "@/components/store/assistant-widget";
import { CartDrawer } from "@/components/store/cart-drawer";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { auth } from "@/lib/auth";
import { getCategories } from "@/server/repositories/catalog";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [session, categories] = await Promise.all([auth(), getCategories()]);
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
