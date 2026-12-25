/* ตั้งค่า Face Rack — แก้ 2 บรรทัดนี้ให้เป็น URL ของ Web App (ลงท้าย /exec) */
window.RACK_CONFIG = {
  // ปลายทางของปุ่มย้ายข้าม Phase
  OTHER_GAS_URL: 'https://script.google.com/macros/s/AKfycbwEs4SoGyVF4ZAmzjVhL2raQmMKJfYQZ4C_p-uTXK8HR_BgohzvJNpf1yrMUhvp0ttUEA/exec',
  OTHER_PHASE: 'Phase 2',
  OTHER_OFF: 'วางเครื่องไม่ ON',
  // GAS Rack (โปรเจกต์ใหม่) — บังคับ
  RACK_GAS_URL: 'https://script.google.com/macros/s/AKfycbw2zpUFB7qxfr_tcnNnTF_svA9gddHA3_5p3vijBLYDrSpKRAFopm6uc7qwMpYLOQ_tQA/exec',
  // GAS Stock (โปรเจกต์เดิม) — ใช้เฉพาะตอนเปิดหน้านี้เดี่ยว ๆ แล้วต้องเข้าสู่ระบบเอง
  // (ถ้าเปิดผ่าน Portal บนโดเมนเดียวกัน จะใช้ session ของ Portal อัตโนมัติ ไม่ต้องกรอก)
  STOCK_GAS_URL: 'https://script.google.com/macros/s/AKfycbxTj90SIFlGbSjpOZ1HtIpnlMQbtTPl1FurzAixCQrfr4nfklK4MgEjfqQSYPJjvguCAg/exec'
};
