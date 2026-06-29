import { useState, type FormEvent } from "react";
import { Loader2, Lock, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { profileService } from "@/services/profileService";
import { Button, Card, Input, Label } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";

function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await profileService.update({ phone, avatarUrl: avatarUrl || undefined });
      updateUser(updated);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPwd(true);
    try {
      await profileService.changePassword(currentPwd, newPwd);
      toast.success("Password changed");
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setSavingPwd(false);
    }
  };

  const handleAvatarFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your account details."
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-1">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover border border-border"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-semibold font-display">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display font-semibold text-foreground truncate">
                {user.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] uppercase tracking-wide bg-secondary text-secondary-foreground font-medium">
                {user.role}
              </span>
            </div>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <Field label={user.role === "faculty" ? "Employee ID" : "Admission Number"} value={user.admissionNumber} />
            <Field label="Department" value={user.department} />
            {user.academicYear && <Field label="Academic Year" value={user.academicYear} />}
            <Field label="Phone" value={user.phone} />
          </dl>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <UserIcon className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold">Editable details</h2>
          </div>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <Label htmlFor="avatar">Profile picture</Label>
                <input
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAvatarFile(f);
                  }}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium file:text-secondary-foreground hover:file:bg-secondary/80 cursor-pointer"
                />
              </div>
            </div>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingProfile ? "Saving…" : "Save changes"}
            </Button>
          </form>

          <div className="border-t border-border my-6" />

          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold">Change password</h2>
          </div>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <Label htmlFor="currentPwd">Current password</Label>
              <Input
                id="currentPwd"
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="newPwd">New password</Label>
                <Input
                  id="newPwd"
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="confirmPwd">Confirm new password</Label>
                <Input
                  id="confirmPwd"
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={savingPwd}>
              {savingPwd && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingPwd ? "Updating…" : "Update password"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_minmax(0,1fr)] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground font-medium truncate">{value}</dd>
    </div>
  );
}

export default ProfilePage;
