import { AccountNav } from "@/components/store/account/account-nav";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "../actions";

export const instant = false;

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const user = await requireUser();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <AccountNav name={user.name} email={user.email} isAdmin={user.role === "ADMIN"} logoutAction={logoutAction} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
