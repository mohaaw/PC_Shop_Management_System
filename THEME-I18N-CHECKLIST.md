# 🚀 Theme & i18n Implementation Checklist

## Quick Reference Guide

---

## 📦 PRE-IMPLEMENTATION

### Dependencies
- [ ] `npm install i18next react-i18next i18next-browser-languagedetector`
- [ ] Verify React version compatibility (18.2.0)
- [ ] Run `npm audit` to check for vulnerabilities

### Backup
- [ ] Create git branch: `git checkout -b feature/theme-i18n`
- [ ] Commit current state
- [ ] Note current working state

---

## 📁 FILE CREATION CHECKLIST

### Contexts
- [ ] `apps/web/src/contexts/ThemeContext.tsx`
- [ ] `apps/web/src/contexts/LocaleContext.tsx`

### i18n Configuration
- [ ] `apps/web/src/i18n/config.ts`
- [ ] `apps/web/src/i18n/types.ts`

### Translation Files - English
- [ ] `apps/web/src/i18n/locales/en/common.json`
- [ ] `apps/web/src/i18n/locales/en/navigation.json`
- [ ] `apps/web/src/i18n/locales/en/dashboard.json`
- [ ] `apps/web/src/i18n/locales/en/login.json`
- [ ] `apps/web/src/i18n/locales/en/settings.json`
- [ ] `apps/web/src/i18n/locales/en/pos.json`
- [ ] `apps/web/src/i18n/locales/en/products.json`
- [ ] `apps/web/src/i18n/locales/en/inventory.json`
- [ ] `apps/web/src/i18n/locales/en/sales.json`
- [ ] `apps/web/src/i18n/locales/en/customers.json`
- [ ] `apps/web/src/i18n/locales/en/employees.json`
- [ ] `apps/web/src/i18n/locales/en/reports.json`
- [ ] `apps/web/src/i18n/locales/en/accounting.json`

### Translation Files - Arabic
- [ ] `apps/web/src/i18n/locales/ar/common.json`
- [ ] `apps/web/src/i18n/locales/ar/navigation.json`
- [ ] `apps/web/src/i18n/locales/ar/dashboard.json`
- [ ] `apps/web/src/i18n/locales/ar/login.json`
- [ ] `apps/web/src/i18n/locales/ar/settings.json`
- [ ] `apps/web/src/i18n/locales/ar/pos.json`
- [ ] `apps/web/src/i18n/locales/ar/products.json`
- [ ] `apps/web/src/i18n/locales/ar/inventory.json`
- [ ] `apps/web/src/i18n/locales/ar/sales.json`
- [ ] `apps/web/src/i18n/locales/ar/customers.json`
- [ ] `apps/web/src/i18n/locales/ar/employees.json`
- [ ] `apps/web/src/i18n/locales/ar/reports.json`
- [ ] `apps/web/src/i18n/locales/ar/accounting.json`

### Components
- [ ] `apps/web/src/components/common/ThemeToggle.tsx`
- [ ] `apps/web/src/components/common/LanguageSwitcher.tsx`

### Styles
- [ ] `apps/web/src/styles/rtl.css`

---

## ✏️ FILE MODIFICATION CHECKLIST

### Critical Files (Day 1)
- [ ] `apps/web/src/main.tsx` - Add providers and i18n import
- [ ] `apps/web/index.html` - Add `dir` attribute
- [ ] `apps/web/package.json` - Add dependencies

### Core Files (Day 2)
- [ ] `apps/web/src/components/Layout.tsx` - Add toggle components
- [ ] `apps/web/src/pages/Settings.tsx` - Add appearance section

### Page Files (Days 3-6)
- [ ] `apps/web/src/pages/Login.tsx`
- [ ] `apps/web/src/pages/Dashboard.tsx`
- [ ] `apps/web/src/pages/POS.tsx`
- [ ] `apps/web/src/pages/Products.tsx`
- [ ] `apps/web/src/pages/Inventory.tsx`
- [ ] `apps/web/src/pages/Sales.tsx`
- [ ] `apps/web/src/pages/Customers.tsx`
- [ ] `apps/web/src/pages/Employees.tsx`
- [ ] `apps/web/src/pages/Reports.tsx`
- [ ] `apps/web/src/pages/Accounting.tsx`
- [ ] `apps/web/src/pages/Settings.tsx`
- [ ] `apps/web/src/pages/PurchaseOrders.tsx`
- [ ] `apps/web/src/pages/Suppliers.tsx`
- [ ] `apps/web/src/pages/ServiceRepairs.tsx`
- [ ] `apps/web/src/pages/WarrantyClaims.tsx`
- [ ] `apps/web/src/pages/BarcodeGenerator.tsx`
- [ ] `apps/web/src/pages/Expenses.tsx`
- [ ] `apps/web/src/pages/FinancialStatements.tsx`
- [ ] `apps/web/src/pages/TaxReports.tsx`
- [ ] `apps/web/src/pages/Commissions.tsx`
- [ ] `apps/web/src/pages/TradeIns.tsx`
- [ ] `apps/web/src/pages/LayawayPlans.tsx`
- [ ] `apps/web/src/pages/CustomerQuotes.tsx`
- [ ] `apps/web/src/pages/EmailTemplates.tsx`
- [ ] `apps/web/src/pages/SupportTickets.tsx`
- [ ] `apps/web/src/pages/UserPermissions.tsx`
- [ ] `apps/web/src/pages/DataBackup.tsx`
- [ ] `apps/web/src/pages/AuditLogs.tsx`

### Component Files
- [ ] `apps/web/src/components/ProductCard.tsx`
- [ ] `apps/web/src/components/ProductCompareDialog.tsx`
- [ ] `apps/web/src/components/ProductDetailDialog.tsx`
- [ ] `apps/web/src/components/ProductFormDialog.tsx`
- [ ] `apps/web/src/components/ProductDetailedSpecs.tsx`
- [ ] `apps/web/src/components/Layout.tsx`
- [ ] `apps/web/src/components/ProtectedRoute.tsx`
- [ ] `apps/web/src/components/ErrorBoundary.tsx`
- [ ] `apps/web/src/components/GlobalErrorFallback.tsx`
- [ ] All components in `components/common/`
- [ ] All components in `components/dashboard/`
- [ ] All components in `components/forms/`
- [ ] All components in `components/modals/`
- [ ] All components in `components/reports/`
- [ ] All components in `components/boards/`

---

## ✅ TESTING CHECKLIST

### Theme System
- [ ] Default theme is light mode
- [ ] Toggle switches to dark mode
- [ ] Toggle switches back to light mode
- [ ] Theme persists after page refresh
- [ ] Theme persists after browser restart
- [ ] All pages render correctly in light mode
- [ ] All pages render correctly in dark mode
- [ ] No visual glitches during theme transition
- [ ] Icons update correctly (sun/moon)
- [ ] Theme works with Arabic language
- [ ] Theme works with English language

### Language System
- [ ] Default language is English
- [ ] Can switch to Arabic
- [ ] Can switch back to English
- [ ] Language persists after page refresh
- [ ] Language persists after browser restart
- [ ] All text is translated in English
- [ ] All text is translated in Arabic
- [ ] RTL layout works correctly for Arabic
- [ ] LTR layout works correctly for English
- [ ] Forms work in both directions
- [ ] Tables display correctly in RTL
- [ ] Menus and dropdowns work in RTL
- [ ] Icons are flipped correctly in RTL
- [ ] Numbers display correctly
- [ ] Date formats work in both languages

### Combined Testing
- [ ] Dark mode + English works
- [ ] Dark mode + Arabic works
- [ ] Light mode + English works
- [ ] Light mode + Arabic works
- [ ] All 4 combinations persist correctly

### Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Responsive Testing
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

### Performance Testing
- [ ] Initial load time < 3 seconds
- [ ] Theme toggle is instant (< 300ms)
- [ ] Language switch is smooth
- [ ] No memory leaks
- [ ] Bundle size increase < 50KB gzipped

---

## 🐛 COMMON ISSUES & FIXES

### Issue: Flash of wrong theme on load
**Fix:** Ensure ThemeContext reads from localStorage before rendering

### Issue: RTL layout broken
**Fix:** Check `dir` attribute on html tag and MUI components

### Issue: Translations not loading
**Fix:** Verify i18n config is imported before App renders

### Issue: localStorage conflicts
**Fix:** Use unique keys (`pcshop_theme`, `pcshop_locale`)

### Issue: Icons not flipping in RTL
**Fix:** Add `flip-rtl` class or use MUI's built-in RTL support

### Issue: Numbers displaying incorrectly
**Fix:** Use `.numeric` class to keep numbers LTR in RTL mode

---

## 🔧 DEBUGGING COMMANDS

```bash
# Check for TypeScript errors
cd apps/web && npx tsc --noEmit

# Run linting
cd apps/web && npm run lint

# Build and check for errors
cd apps/web && npm run build

# Check bundle size
cd apps/web && npm run build -- --stats

# Test in production mode
cd apps/web && npm run preview
```

---

## 📊 PROGRESS TRACKER

### Day 1: Foundation
- [ ] Dependencies installed
- [ ] ThemeContext created
- [ ] LocaleContext created
- [ ] i18n config created
- [ ] Translation files (basic)
- [ ] main.tsx updated

### Day 2: Core Components
- [ ] ThemeToggle created
- [ ] LanguageSwitcher created
- [ ] Layout updated
- [ ] RTL CSS created
- [ ] Settings page updated

### Day 3: Core Pages
- [ ] Login page translated
- [ ] Dashboard page translated
- [ ] Navigation translated
- [ ] Common components translated

### Day 4: Feature Pages
- [ ] POS page translated
- [ ] Products page translated
- [ ] Inventory page translated
- [ ] Sales page translated

### Day 5: Secondary Pages
- [ ] Customers page translated
- [ ] Employees page translated
- [ ] Reports page translated
- [ ] Accounting page translated
- [ ] Settings page fully updated

### Day 6: Remaining & Testing
- [ ] All other pages translated
- [ ] All components translated
- [ ] Full testing completed
- [ ] Bug fixes

### Day 7: Final
- [ ] User acceptance testing
- [ ] Documentation updated
- [ ] Ready for deployment

---

## 🎯 DEFINITION OF DONE

A task is considered complete when:
- ✅ Code is written and committed
- ✅ TypeScript compiles without errors
- ✅ No console errors or warnings
- ✅ Tested in both light and dark modes
- ✅ Tested in both English and Arabic
- ✅ Works on all target browsers
- ✅ Works on all target screen sizes
- ✅ Performance impact is acceptable
- ✅ Code is documented

---

## 📞 ESCALATION PATH

If you encounter blockers:

1. **Check Documentation**
   - Review THEME-I18N-IMPLEMENTATION-PLAN.md
   - Check MUI documentation
   - Check react-i18next documentation

2. **Debug**
   - Enable debug mode: `?debug=true`
   - Check browser console
   - Check localStorage values

3. **Rollback if Needed**
   - Use git to revert changes
   - Comment out problematic code
   - Deploy working version

4. **Document Issues**
   - Create issue ticket
   - Document workaround
   - Update this checklist

---

**Last Updated:** March 12, 2026  
**Version:** 1.0
