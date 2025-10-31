# Debug Checklist for Domain Safelist Issue

## 1. Verify Domain Format in Worqhat Dashboard
Check that your safelist includes ALL these formats:
- `http://localhost:3000`
- `http://localhost`
- `http://127.0.0.1:3000`
- `http://127.0.0.1`

## 2. Check Browser Console
1. Open DevTools (F12)
2. Go to Network tab
3. Upload a file
4. Click on the failed request
5. Check:
   - **Request URL**: Should be `http://localhost:3000/api/flows/file/...`
   - **Request Headers**: Look for `Origin` header - what does it say?
   - **Response Headers**: Check error message details

## 3. Common Issues

### Issue: Port mismatch
- If your dev server is NOT on port 3000 (Vite said "Port 3000 is in use, trying another one")
- Check what port it's actually using in the console output
- Add THAT port to your safelist

### Issue: Protocol
- Ensure you're using `http://` NOT `https://` for localhost

### Issue: API expects specific origin format
- Some APIs want just the domain without path
- Some want domain:port format

## 4. Test Commands

In browser console, run:
```javascript
console.log('Current origin:', window.location.origin);
console.log('API Key configured:', !!localStorage.getItem('worqhat_api_key'));
console.log('Workflow ID configured:', !!localStorage.getItem('worqhat_workflow_id'));
```

## 5. Alternative: Disable Origin Check (if proxy headers aren't working)
If the proxy header modification isn't working, check your actual port number and add it to safelist.
