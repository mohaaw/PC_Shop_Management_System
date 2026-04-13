# I18N Translation Quick-Start Guide

## Overview

This guide provides step-by-step instructions for translating the PC Shop Management System from hardcoded English to i18n translations.

**Total Scope:** 28 pages, ~3,000 strings
**Estimated Time:** 80-120 hours
**Priority Order:** Batch 1 → Batch 2 → Batch 3 → Batch 4

---

## Quick Start (First Time Setup)

### Step 1: Understand the Structure

```
apps/web/public/locales/
├── en/          # English translations
│   ├── common.json
│   ├── dashboard.json
│   ├── pos.json
│   └── ... (29 files total)
└── ar/          # Arabic translations
    ├── common.json
    ├── dashboard.json
    ├── pos.json
    └── ... (29 files total)
```

### Step 2: Learn the Hook

```typescript
import { useAppTranslation } from '../contexts/LocaleContext';

function MyComponent() {
  const { t, locale, direction } = useAppTranslation();
  
  return (
    <div>
      <h1>{t('page.title')}</h1>
      <p>{t('page.subtitle')}</p>
    </div>
  );
}
```

### Step 3: Translation Pattern

```typescript
// ❌ BEFORE (Hardcoded)
<Typography variant="h4">Dashboard</Typography>
<Button>Save</Button>
<TextField label="Email" />

// ✅ AFTER (Translated)
<Typography variant="h4">{t('dashboard.title')}</Typography>
<Button>{t('common:actions.save')}</Button>
<TextField label={t('common:fields.email')} />
```

---

## Implementation Workflow (Per Page)

### Phase 1: Prepare Translation Files (15-30 min per page)

1. **Open the page file** (e.g., `Dashboard.tsx`)
2. **Identify all hardcoded strings**
3. **Create translation keys** in `en/[page].json`
4. **Add Arabic translations** in `ar/[page].json`

Example for Dashboard:

```json
// apps/web/public/locales/en/dashboard.json
{
  "title": "Dashboard",
  "welcome": "Welcome back! Here's what's happening today.",
  "stats": {
    "todaySales": "Today's Sales",
    "orders": "Orders"
  }
}
```

```json
// apps/web/public/locales/ar/dashboard.json
{
  "title": "لوحة التحكم",
  "welcome": "مرحبًا بعودتك! إليك ما يحدث اليوم.",
  "stats": {
    "todaySales": "مبيعات اليوم",
    "orders": "الطلبات"
  }
}
```

### Phase 2: Update Component (30-60 min per page)

1. **Add import** at top of file:
```typescript
import { useAppTranslation } from '../contexts/LocaleContext';
```

2. **Add hook** in component:
```typescript
const { t, locale, direction } = useAppTranslation();
```

3. **Replace all strings** with `t()` calls:
```typescript
// Replace this:
<Typography>Dashboard</Typography>

// With this:
<Typography>{t('dashboard.title')}</Typography>
```

4. **Handle dynamic values** with interpolation:
```typescript
// Replace this:
<span>{productCount} Products</span>

// With this:
<span>{t('products.count', { count: productCount })}</span>
```

### Phase 3: Test (15-30 min per page)

1. **Test in English:**
   - Navigate to the page
   - Verify all text displays correctly
   - Check for any missed strings

2. **Test in Arabic:**
   - Switch language to Arabic (use language switcher)
   - Verify all text is translated
   - Check RTL layout is correct
   - Verify numbers and dates format correctly

3. **Test interactions:**
   - Click all buttons
   - Fill out forms
   - Trigger error states
   - Verify messages are translated

---

## Common Patterns & Solutions

### Pattern 1: Simple String Replacement

```typescript
// ❌ Before
<Typography variant="h4">Products</Typography>

// ✅ After
<Typography variant="h4">{t('products.title')}</Typography>
```

### Pattern 2: String with Variable

```typescript
// ❌ Before
<Typography>{lowStockCount} Low Stock Items</Typography>

// ✅ After
<Typography>{t('products.stats.lowStock', { count: lowStockCount })}</Typography>
```

Translation file:
```json
{
  "stats": {
    "lowStock": "{{count}} Low Stock Items",
    "lowStock_one": "{{count}} Low Stock Item",
    "lowStock_other": "{{count}} Low Stock Items"
  }
}
```

### Pattern 3: Conditional Text

```typescript
// ❌ Before
<Chip label={isActive ? 'Active' : 'Inactive'} />

// ✅ After
<Chip label={t(isActive ? 'common:status.active' : 'common:status.inactive')} />
```

### Pattern 4: Array Mapping

```typescript
// ❌ Before
{tabs.map(tab => (
  <Tab label={tab.label} key={tab.id} />
))}

// ✅ After
{tabs.map(tab => (
  <Tab label={t(tab.translationKey)} key={tab.id} />
))}
```

### Pattern 5: Error Messages

```typescript
// ❌ Before
setError('Failed to create product');

// ✅ After
setError(t('products.errors.createFailed'));
```

### Pattern 6: Form Validation

```typescript
// ❌ Before
if (!email) {
  errors.email = 'Email is required';
}

// ✅ After
if (!email) {
  errors.email = t('common:validation.required');
}
```

### Pattern 7: Dialog Titles

```typescript
// ❌ Before
<DialogTitle>Edit Customer</DialogTitle>

// ✅ After
<DialogTitle>{t('customers.dialogs.editCustomer')}</DialogTitle>
```

### Pattern 8: Placeholders

```typescript
// ❌ Before
<TextField placeholder="Search products..." />

// ✅ After
<TextField placeholder={t('products.filters.searchPlaceholder')} />
```

---

## Using Common Translations

Many strings are shared across pages. Use the `common` namespace:

```typescript
// Actions
t('common:actions.save')
t('common:actions.cancel')
t('common:actions.delete')
t('common:actions.edit')
t('common:actions.add')
t('common:actions.search')
t('common:actions.export')
t('common:actions.print')

// Fields
t('common:fields.name')
t('common:fields.email')
t('common:fields.phone')
t('common:fields.address')
t('common:fields.date')
t('common:fields.status')

// Status
t('common:status.active')
t('common:status.inactive')
t('common:status.pending')
t('common:status.completed')
t('common:status.cancelled')

// Messages
t('common:messages.success')
t('common:messages.error')
t('common:messages.confirmDelete')
```

---

## Handling Special Cases

### Case 1: HTML in Translations

```typescript
// Use Trans component if needed
import { Trans } from 'react-i18next';

<Trans i18nKey="dashboard.welcome" values={{ name: userName }}>
  Welcome back, <strong>{{name}}</strong>!
</Trans>
```

### Case 2: Pluralization

```json
{
  "items": "Item",
  "items_one": "Item",
  "items_other": "Items",
  "items_zero": "No items"
}
```

```typescript
t('products.items', { count: 0 })  // "No items"
t('products.items', { count: 1 })  // "Item"
t('products.items', { count: 5 })  // "Items"
```

### Case 3: Dynamic Keys

```typescript
// For dynamic keys, ensure the key exists
const statusKey = `status.${status}`;
<Chip label={t(`common:${statusKey}`)} />
```

### Case 4: Currency & Numbers

```typescript
// Keep using format utilities for currency/numbers
import { formatCurrency, formatNumber } from '../utils/format';

<Typography>{formatCurrency(price)}</Typography>
<Typography>{formatNumber(quantity)}</Typography>
```

---

## Testing Checklist

### Before Committing:

- [ ] All English text is replaced with `t()` calls
- [ ] Translation keys added to `en/[page].json`
- [ ] Arabic translations added to `ar/[page].json`
- [ ] No hardcoded English strings remain
- [ ] Page works in English
- [ ] Page works in Arabic
- [ ] RTL layout is correct
- [ ] All buttons work
- [ ] All forms work
- [ ] Error messages are translated
- [ ] Success messages are translated
- [ ] Empty states are translated
- [ ] Tooltips are translated

### Quick Test Commands:

```bash
# Check for remaining hardcoded strings
grep -n '["'"'"'][A-Z][a-zA-Z ]*["'"'"']' apps/web/src/pages/Dashboard.tsx | \
  grep -v 'import\|from\|t('

# Verify translation files are valid JSON
node -e "console.log(JSON.parse(require('fs').readFileSync('apps/web/public/locales/en/dashboard.json')))"
```

---

## Troubleshooting

### Issue: Translation not showing

**Solution:**
1. Check key exists in translation file
2. Verify key path is correct (e.g., `dashboard.stats.todaySales`)
3. Check for typos in key name
4. Ensure JSON is valid

### Issue: Arabic text not RTL

**Solution:**
1. Verify `direction` from hook is applied
2. Check theme is set to RTL for Arabic
3. Ensure `dir={direction}` on root element

### Issue: Interpolation not working

**Solution:**
```typescript
// Wrong
t('page.key', { name })

// Correct
t('page.key', { name: name })
```

### Issue: Missing translation shows key

This is expected behavior. If you see the key instead of text:
1. Check translation file has the key
2. Verify namespace is correct
3. Check for JSON syntax errors

---

## Productivity Tips

### Tip 1: Work in Batches

Complete all strings in one section before moving to the next:
1. Page titles & headers
2. Stats & labels
3. Buttons & actions
4. Form fields
5. Messages & errors

### Tip 2: Use Find & Replace

For repeated patterns:
```
Find: "Save"
Replace: {t('common:actions.save')}
```

### Tip 3: Copy Pattern from Existing

Settings.tsx and Products.tsx have good examples. Copy their patterns.

### Tip 4: Test Frequently

Test after every 10-15 strings to catch issues early.

### Tip 5: Use the Checklist

Mark off strings as you translate them in the checklist document.

---

## Git Workflow

### Before Starting a Page:

```bash
# Create a branch
git checkout -b i18n-translate-dashboard

# Or for a batch
git checkout -b i18n-batch-1
```

### After Completing a Page:

```bash
# Stage changes
git add apps/web/src/pages/Dashboard.tsx
git add apps/web/public/locales/en/dashboard.json
git add apps/web/public/locales/ar/dashboard.json

# Commit
git commit -m "i18n: translate Dashboard page (#1)"
```

### If You Need to Revert:

```bash
# Revert specific file
git checkout HEAD -- apps/web/src/pages/Dashboard.tsx
```

---

## Progress Tracking

Update the checklist document after each page:

```markdown
## 1. Dashboard.tsx ✅ COMPLETE

**File:** `apps/web/src/pages/Dashboard.tsx`
**Translation Keys:** 87
**Status:** ✅ Complete
**Completed:** March 12, 2026
```

---

## Resources

- **Master Plan:** `I18N-TRANSLATION-MASTER-PLAN.md`
- **Checklist:** `I18N-TRANSLATION-CHECKLIST.md`
- **Existing Translations:** `apps/web/public/locales/en/`
- **Locale Context:** `apps/web/src/contexts/LocaleContext.tsx`

---

## Getting Help

If you encounter issues:

1. Check existing translated pages (Settings.tsx, Products.tsx)
2. Review the LocaleContext for hook usage
3. Check i18n configuration in `apps/web/src/i18n/`
4. Look for similar patterns in other pages

---

**Ready to start? Begin with Dashboard.tsx!**

```bash
# Open the files
code apps/web/src/pages/Dashboard.tsx
code apps/web/public/locales/en/dashboard.json
code apps/web/public/locales/ar/dashboard.json
```
