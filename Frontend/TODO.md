for all screen t# TODO: Resize Hero Section Card

## Steps from Approved Plan

1. **[x] Edit Frontend/src/components/Hero.jsx**
   - [x] Update inner container style to height: '80vh' (remove minHeight).
   - [x] Adjust image container: className to "w-full sm:w-1/2 h-full bg-pink-100 relative overflow-hidden flex-shrink-0" (from h-48 sm:h-auto, w-[45%] to w-1/2).
   - [x] Adjust text container padding: "flex-1 flex items-center justify-center sm:justify-start px-4 sm:pl-8 py-8 sm:py-0" to minimize side gaps while keeping readability.
   - [x] Ensure outer/inner containers have no extra margins (already w-full mx-0 implicit).

2. **Test Locally**
   - Run `cd Frontend && npm run dev` to start Vite server.
   - Verify hero height ~80vh, full-width no left/right gaps, image covers full height responsively.

3. **Visual Verification**
   - Launch browser to http://localhost:5173 (home page) and confirm matches image scale.
   - Check mobile/desktop responsiveness.

4. **Cleanup**
   - Update this TODO with [x] completions.
   - Close server if needed.

Status: In progress.
Status: Edits implemented; verification pending.
