import React, { useState } from "react";
import { UserProfile } from "../types";
import { validateEmail, validatePersonName, validatePhoneDigits } from "../utils/validators";
import { getUserInitials } from "../data/initialResources";
import { Icon } from "./Icon";
import { CONTROL_CLASS, PRIMARY_CLASS } from "./ui";

interface ProfileViewProps {
  user: UserProfile;
  onSave: (user: UserProfile) => Promise<void> | void;
  onLogout: () => Promise<void> | void;
  onNotify: (message: string) => void;
  myResourcesCount: number;
  myAgreementsCount: number;
}

export function ProfileView({
  user,
  onSave,
  onLogout,
  onNotify,
  myResourcesCount,
  myAgreementsCount,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    form?: string;
  }>({});

  const initials = getUserInitials(user.name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim();
    const digits = phone.replace(/\D/g, "");
    const nextErrors: { name?: string; email?: string; phone?: string } = {};

    const nameCheck = validatePersonName(cleanName);
    if (!nameCheck.valid) nextErrors.name = nameCheck.error;

    const emailCheck = validateEmail(cleanEmail);
    if (!emailCheck.valid) nextErrors.email = emailCheck.error;

    const phoneCheck = validatePhoneDigits(digits);
    if (!phoneCheck.valid) nextErrors.phone = phoneCheck.error;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        id: user.id,
        name: cleanName,
        email: cleanEmail,
        phone: digits,
        registered: true,
      });
      setEditing(false);
      onNotify("Perfil actualizado correctamente.");
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "No se pudo actualizar el perfil.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setErrors({});
  };

  return (
    <section className="mx-auto max-w-2xl">
      <p className="mb-2 text-sm font-semibold text-[var(--accent)]">TU INFORMACIÓN</p>
      <h1 className="text-[28px] font-bold">Mi Perfil</h1>
      <p className="mb-6 mt-2 text-sm text-[var(--muted)]">
        Administra tu información personal y tu cuenta.
      </p>

      <div className="space-y-5">
        {/* Avatar y datos principales */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-teal-100 bg-[#dceee7] text-xl font-bold text-teal-900 dark:border-teal-900/50">
              {initials}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold">{user.name}</h2>
              <p className="text-sm text-[var(--muted)]">{user.email}</p>
              {user.phone && <p className="mt-0.5 text-sm text-[var(--muted)]">+52 {user.phone}</p>}
            </div>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-teal-500/8"
              >
                <Icon name="tool" className="h-4 w-4" />
                <span>Editar</span>
              </button>
            )}
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-center">
            <p className="text-3xl font-bold text-[var(--accent)]">{myResourcesCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Recursos publicados</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-center">
            <p className="text-3xl font-bold text-[var(--accent)]">{myAgreementsCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Acuerdos registrados</p>
          </div>
        </div>

        {/* Formulario de edición */}
        {editing && (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7"
          >
            <h3 className="text-base font-semibold">Editar información</h3>

            {errors.form && (
              <p
                role="alert"
                className="rounded-lg bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {errors.form}
              </p>
            )}

            <div>
              <label htmlFor="profile-name" className="block text-sm font-semibold">
                Nombre completo
              </label>
              <input
                id="profile-name"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                className={`${CONTROL_CLASS} mt-2 w-full ${
                  errors.name ? "border-red-600 focus-visible:ring-red-600" : ""
                }`}
              />
              {errors.name && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-sm font-semibold">
                Correo electrónico
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                className={`${CONTROL_CLASS} mt-2 w-full ${
                  errors.email ? "border-red-600 focus-visible:ring-red-600" : ""
                }`}
              />
              {errors.email && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-sm font-semibold">
                Número de WhatsApp (10 dígitos)
              </label>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`${CONTROL_CLASS} flex items-center font-medium text-[var(--muted)]`}
                >
                  +52
                </span>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPhone(onlyDigits);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  className={`${CONTROL_CLASS} min-w-0 flex-1 ${
                    errors.phone ? "border-red-600 focus-visible:ring-red-600" : ""
                  }`}
                />
              </div>
              {errors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={cancelEdit}
                className={`${CONTROL_CLASS} flex-1 font-semibold`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`${PRIMARY_CLASS} flex-1 disabled:opacity-60`}
              >
                {submitting ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}

        {/* Cerrar sesión */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h3 className="mb-3 text-base font-semibold">Sesión</h3>
          <button
            type="button"
            onClick={() => void onLogout()}
            className={`${CONTROL_CLASS} w-full font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400`}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </section>
  );
}
