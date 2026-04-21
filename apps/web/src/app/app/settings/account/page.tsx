export default function AccountSettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <section className="glass rounded-xl p-6">
        <h2 className="text-sm font-semibold mb-5">Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Display name</label>
            <input className="input" defaultValue="Your Name" />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Email</label>
            <input className="input" defaultValue="you@example.com" disabled />
            <p className="mt-1 text-xs text-white/30">Email is sourced from your GitHub account.</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-lg transition-colors">
            Save changes
          </button>
        </div>
      </section>

      <section className="glass rounded-xl p-6 border border-red-500/20">
        <h2 className="text-sm font-semibold text-red-400 mb-2">Danger zone</h2>
        <p className="text-xs text-white/40 mb-4">
          Deleting your account will remove all projects and deployments. This cannot be undone.
        </p>
        <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium rounded-lg transition-colors">
          Delete account
        </button>
      </section>
    </div>
  );
}
