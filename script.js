// ⚠️ แก้ 2 บรรทัดนี้ โดยเอาค่าที่จดมาจาก Supabase มาใส่
const SUPABASE_URL = 'https://drqllypjwkagptxyqlbe.supabase.co'; 
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRycWxseXBqd2thZ3B0eHlxbGJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExNTE5ODUsImV4cCI6MjA4NjcyNzk4NX0.CaAVVJrau2uHu7jAW6oYdE4tA9O-4vmhaRXqxvdO2oY'; 

// เริ่มการเชื่อมต่อ
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ฟังก์ชันส่งใบสมัคร
async function handleSubmit(e) {
    if(e) e.preventDefault(); // ป้องกันหน้าเว็บรีโหลดเอง

    // 1. ดึงข้อมูลจากฟอร์ม
    const fullname = document.getElementById('fullname')?.value || '-';
    const nickname = document.getElementById('nickname')?.value || '-';
    const phone = document.getElementById('studentPhone')?.value || '-';
    const lineId = document.getElementById('studentLineId')?.value || '-';
    const fileInput = document.getElementById('slipFile'); // ช่องอัปโหลดสลิป
    
    // แสดงว่ากำลังทำงาน (Loading)
    Swal.fire({ title: 'กำลังบันทึกข้อมูล...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        let slipPublicUrl = '';

        // 2. ถ้ามีการแนบสลิป ให้ส่งรูปไปเก็บก่อน
        if (fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            // ตั้งชื่อไฟล์ไม่ให้ซ้ำ (ใช้เวลาปัจจุบัน + ชื่อเดิม)
            const fileName = `slip_${Date.now()}_${file.name.replace(/\s/g, '')}`;
            
            // อัปโหลดไปที่ถังชื่อ 'slips' (ที่เราสร้างใน SQL)
            const { data: uploadData, error: uploadError } = await supabase
                .storage
                .from('slips')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // ขอลิงก์รูปภาพมาเก็บไว้
            const { data: urlData } = supabase.storage.from('slips').getPublicUrl(fileName);
            slipPublicUrl = urlData.publicUrl;
        }

        // 3. บันทึกข้อมูลนักเรียนลงตาราง 'students'
        const { error: insertError } = await supabase
            .from('students')
            .insert([{
                fullname: fullname,
                nickname: nickname,
                phone: phone,
                line_id: lineId,
                slip_url: slipPublicUrl,
                status: 'รอตรวจสอบ'
                // เพิ่ม field อื่นๆ ตามต้องการ เช่น tutor, course, price
            }]);

        if (insertError) throw insertError;

        // 4. สำเร็จ!
        Swal.fire('สำเร็จ!', 'สมัครเรียนเรียบร้อยแล้ว', 'success').then(() => {
            window.location.reload(); // รีโหลดหน้าเว็บ
        });

    } catch (error) {
        console.error('Error:', error);
        Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
    }
}