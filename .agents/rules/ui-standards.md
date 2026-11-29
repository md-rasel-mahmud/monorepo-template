# UI & Frontend Standards

1. **Select Components**:
   - Never use native HTML `<select>` and `<option>`.
   - Always use Shadcn UI Select component from `@repo/ui/select`:
     `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem`.

2. **Dialogs & Confirmations**:
   - Never use `window.confirm()`, `window.alert()`, `confirm()`, or `alert()`.
   - Always use `@repo/ui/alert-dialog` for modal confirmations with descriptive titles and action buttons.
   - Always use `sonner` `toast` for toast notifications (`toast.success`, `toast.error`, `toast.info`).

3. **Internationalization (i18n)**:
   - Every user-visible text must use `t("key")`.
   - All keys must be defined in both `apps/dashboard/src/lib/i18n/en.json` and `apps/dashboard/src/lib/i18n/bn.json`.
   - Maintain 100% translation key coverage.

4. **Forms and Zod Validation**:
   - Avoid `.default(...)` in Zod schemas when paired with `zodResolver` to prevent `z.input` vs `z.infer` typing mismatch; use `useForm({ defaultValues: ... })` instead.
