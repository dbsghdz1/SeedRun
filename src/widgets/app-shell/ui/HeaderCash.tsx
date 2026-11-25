import { getMyAccount } from '@/entities/account';

export default async function HeaderCash() {
  const account = await getMyAccount();

  if (!account) {
    return null;
  }

  return <div>보유 현금 {account.cashKrw.toLocaleString()}원</div>;
}
