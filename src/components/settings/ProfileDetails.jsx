import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const EMPTY = {
  phone: '',
  company: '',
  job_title: '',
  address1: '',
  address2: '',
  city: '',
  region: '',
  postal: '',
  country: '',
  website: '',
};

const FIELDS = [
  { key: 'phone', label: 'Phone number', type: 'tel', placeholder: '+27 82 000 0000', autoComplete: 'tel', span: 'sm:col-span-1' },
  { key: 'company', label: 'Company', placeholder: 'Acme Studio', autoComplete: 'organization', span: 'sm:col-span-1' },
  { key: 'job_title', label: 'Job title', placeholder: 'Product designer', autoComplete: 'organization-title', span: 'sm:col-span-2' },
  { key: 'address1', label: 'Street address', placeholder: '12 Long Street', autoComplete: 'address-line1', span: 'sm:col-span-2' },
  { key: 'address2', label: 'Apartment, suite, etc.', placeholder: 'Unit 4 (optional)', autoComplete: 'address-line2', span: 'sm:col-span-2' },
  { key: 'city', label: 'City', placeholder: 'Cape Town', autoComplete: 'address-level2', span: 'sm:col-span-1' },
  { key: 'region', label: 'State / Province', placeholder: 'Western Cape', autoComplete: 'address-level1', span: 'sm:col-span-1' },
  { key: 'postal', label: 'Postal code', placeholder: '8001', autoComplete: 'postal-code', span: 'sm:col-span-1' },
  { key: 'country', label: 'Country', placeholder: 'South Africa', autoComplete: 'country-name', span: 'sm:col-span-1' },
  { key: 'website', label: 'Website', type: 'url', placeholder: 'https://yourstudio.com', autoComplete: 'url', span: 'sm:col-span-2' },
];

/** Contact and address details kept on the account's profile metadata. */
export default function ProfileDetails() {
  const { session } = useAuth();
  const { toast } = useToast();
  const metadata = session?.user?.user_metadata || {};
  const stored = metadata.profile || {};
  const [draft, setDraft] = useState({ ...EMPTY, ...stored });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft({ ...EMPTY, ...(session?.user?.user_metadata?.profile || {}) });
  }, [session?.user?.id]);

  const dirty = Object.keys(EMPTY).some(
    (key) => String(draft[key] || '').trim() !== String(stored[key] || '').trim()
  );

  const update = (key) => (event) => setDraft((current) => ({ ...current, [key]: event.target.value }));

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const profile = Object.fromEntries(
        Object.entries(draft).map(([key, value]) => [key, String(value || '').trim()])
      );
      const { error } = await supabase.auth.updateUser({ data: { ...metadata, profile } });
      if (error) throw error;
      toast({ title: 'Profile details saved' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not save your details',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[13.5px] font-bold">Personal details</h2>
          <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
            Contact and address information kept on your account.
          </p>
        </div>
        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">Private</span>
      </div>

      <form onSubmit={handleSave} className="mt-4 grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className={field.span}>
            <label htmlFor={`profile-${field.key}`} className="text-[11px] font-semibold text-muted-foreground">
              {field.label}
            </label>
            <input
              id={`profile-${field.key}`}
              type={field.type || 'text'}
              value={draft[field.key] || ''}
              onChange={update(field.key)}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              maxLength={120}
              className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] font-medium text-foreground outline-none transition placeholder:text-ink-3 focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
            />
          </div>
        ))}

        <div className="flex items-center justify-end sm:col-span-2">
          <button
            type="submit"
            disabled={saving || !dirty}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12px] font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save details
          </button>
        </div>
      </form>
    </section>
  );
}
