async function postJSON(url, data){
  const res = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  return res.json();
}

document.getElementById('intakeForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const f = new FormData(e.target);
  const obj = Object.fromEntries(f.entries());
  document.querySelector('.status').textContent = 'sending...';
  try{
    const res = await postJSON('/api/send-intake', obj);
    if(res.ok){
      document.querySelector('.status').textContent = 'OTP sent. Check your SMS.';
      // redirect to verify with token prefilled
      const token = encodeURIComponent(res.token);
      setTimeout(()=> location.href = '/verify.html?token='+token, 800);
    } else {
      document.querySelector('.status').textContent = res.error || 'Error sending OTP';
    }
  }catch(err){
    document.querySelector('.status').textContent = 'Network error';
  }
});

document.getElementById('verifyForm')?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const token = document.getElementById('token').value.trim();
  const otp = document.getElementById('otp').value.trim();
  document.getElementById('vstatus').textContent = 'verifying...';
  try{
    const res = await postJSON('/api/verify-otp', {token, otp});
    if(res.ok){
      document.getElementById('vstatus').textContent = 'Verified ✓';
      setTimeout(()=> location.href = '/', 1200);
    } else {
      document.getElementById('vstatus').textContent = res.error || 'Invalid OTP';
    }
  }catch(err){
    document.getElementById('vstatus').textContent = 'Network error';
  }
});
