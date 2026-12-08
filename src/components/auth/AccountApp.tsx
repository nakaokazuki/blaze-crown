import ProfilePanel from './ProfilePanel';

export default function AccountApp() {
  return (
    <div className="wiki-layout px-4 py-6 lg:px-6">
      <h1 className="page-title mb-4">アカウント</h1>
      <p className="mb-4 text-sm text-[#666]">ヘッダー右上の「プロフィール」からも同じ内容を確認できます。</p>
      <ProfilePanel variant="page" />
    </div>
  );
}