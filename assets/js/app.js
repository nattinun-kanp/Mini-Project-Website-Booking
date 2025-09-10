// Concert Booking Application JavaScript
// ระบบจองบัตรคอนเสิร์ตออนไลน์

// ข้อมูลคอนเสิร์ต
const concertData = {
    1: {
        name: 'BLACKPINK WORLD TOUR',
        venue: 'Impact Arena, เมืองทองธานี',
        dates: ['2024-12-15', '2024-12-16'],
        image: '🎤'
    },
    2: {
        name: 'BTS PERMISSION TO DANCE',
        venue: 'Rajamangala Stadium',
        dates: ['2024-12-22', '2024-12-23'],
        image: '🎸'
    },
    3: {
        name: 'TAYLOR SWIFT ERAS TOUR',
        venue: 'National Stadium',
        dates: ['2025-01-05', '2025-01-06', '2025-01-07'],
        image: '🎹'
    }
};

// ข้อมูลที่นั่งและราคา
const seatPrices = {
    VIP: 5000,
    A: 3500,
    B: 2500
};

// ตัวแปรสำหรับเก็บข้อมูลการจอง
let currentBooking = {
    eventId: null,
    eventName: '',
    venue: '',
    showtime: '',
    selectedSeats: [],
    totalPrice: 0,
    customerInfo: {},
    paymentInfo: {}
};

// Event 1: DOMContentLoaded - โหลดข้อมูลเมื่อหน้าเว็บพร้อม
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    initializePage();
    loadBookingData();
});

// Event 2: Storage - ตรวจสอบการเปลี่ยนแปลงใน localStorage
window.addEventListener('storage', function(e) {
    console.log('Storage changed:', e.key);
    if (e.key === 'concertBooking') {
        loadBookingData();
    }
});

// ฟังก์ชันเริ่มต้นหน้าเว็บ
function initializePage() {
    const currentPage = getCurrentPage();
    
    switch(currentPage) {
        case 'index':
            initializeHomePage();
            break;
        case 'booking':
            initializeBookingPage();
            break;
        case 'confirm':
            initializeConfirmPage();
            break;
    }
}

// ตรวจสอบหน้าปัจจุบัน
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('booking.html')) return 'booking';
    if (path.includes('confirm.html')) return 'confirm';
    return 'index';
}

// เริ่มต้นหน้าแรก
function initializeHomePage() {
    console.log('Initializing home page');
    // เพิ่ม event listeners สำหรับปุ่มจองบัตร
    const bookButtons = document.querySelectorAll('.book-btn');
    bookButtons.forEach(button => {
        // Event 3: Click - คลิกปุ่มจองบัตร
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const eventCard = this.closest('.event-card');
            const eventId = eventCard.dataset.eventId;
            bookEvent(eventId);
        });
        
        // Event 4: Mouseover - Hover ปุ่มจองบัตร
        button.addEventListener('mouseover', function() {
            this.style.transform = 'translateY(-2px) scale(1.05)';
        });
        
        // Event 5: Mouseout - ออกจาก Hover ปุ่มจองบัตร
        button.addEventListener('mouseout', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// เริ่มต้นหน้าจองบัตร
function initializeBookingPage() {
    console.log('Initializing booking page');
    
    // โหลดข้อมูลจาก URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('event');
    
    if (eventId && concertData[eventId]) {
        currentBooking.eventId = eventId;
        currentBooking.eventName = concertData[eventId].name;
        currentBooking.venue = concertData[eventId].venue;
        
        // อัปเดตชื่อคอนเสิร์ต
        const eventTitle = document.getElementById('event-title');
        if (eventTitle) {
            eventTitle.textContent = `จองบัตร ${concertData[eventId].name}`;
        }
    }
    
    // สร้างที่นั่ง
    generateSeats();
    
    // Event 6: Change - เปลี่ยนรอบการแสดง
    const showtimeSelect = document.getElementById('showtime-select');
    if (showtimeSelect) {
        showtimeSelect.addEventListener('change', function() {
            currentBooking.showtime = this.value;
            updateBookingSummary();
            saveBookingData();
            validateStep1();
        });
    }
    
    // เพิ่ม event listeners สำหรับฟอร์ม
    setupFormValidation();
}

// สร้างที่นั่ง
function generateSeats() {
    const zones = [
        { class: 'vip-grid', zone: 'VIP', rows: 4, seatsPerRow: 8 },
        { class: 'zone-a-grid', zone: 'A', rows: 6, seatsPerRow: 12 },
        { class: 'zone-b-grid', zone: 'B', rows: 8, seatsPerRow: 15 }
    ];
    
    zones.forEach(zoneInfo => {
        const grid = document.querySelector(`.${zoneInfo.class}`);
        if (grid) {
            grid.innerHTML = '';
            
            for (let row = 1; row <= zoneInfo.rows; row++) {
                for (let seat = 1; seat <= zoneInfo.seatsPerRow; seat++) {
                    const seatElement = document.createElement('div');
                    const seatId = `${zoneInfo.zone}${row}-${seat}`;
                    
                    seatElement.className = 'seat available';
                    seatElement.dataset.seatId = seatId;
                    seatElement.dataset.zone = zoneInfo.zone;
                    seatElement.dataset.price = seatPrices[zoneInfo.zone];
                    seatElement.textContent = seat;
                    
                    // สุ่มที่นั่งที่ไม่ว่าง (10% ของที่นั่งทั้งหมด)
                    if (Math.random() < 0.1) {
                        seatElement.className = 'seat occupied';
                    } else {
                        // Event 7: Click - คลิกเลือกที่นั่ง
                        seatElement.addEventListener('click', function() {
                            toggleSeat(this);
                        });
                        
                        // Event 8: Mouseover - Hover ที่นั่ง
                        seatElement.addEventListener('mouseover', function() {
                            if (this.classList.contains('available')) {
                                this.style.transform = 'scale(1.1)';
                            }
                        });
                        
                        // Event 9: Mouseout - ออกจาก Hover ที่นั่ง
                        seatElement.addEventListener('mouseout', function() {
                            if (this.classList.contains('available')) {
                                this.style.transform = 'scale(1)';
                            }
                        });
                    }
                    
                    grid.appendChild(seatElement);
                }
            }
        }
    });
}

// เลือก/ยกเลิกที่นั่ง
function toggleSeat(seatElement) {
    const seatId = seatElement.dataset.seatId;
    const zone = seatElement.dataset.zone;
    const price = parseInt(seatElement.dataset.price);
    
    if (seatElement.classList.contains('available')) {
        // เลือกที่นั่ง
        seatElement.classList.remove('available');
        seatElement.classList.add('selected');
        
        currentBooking.selectedSeats.push({
            id: seatId,
            zone: zone,
            price: price
        });
    } else if (seatElement.classList.contains('selected')) {
        // ยกเลิกที่นั่ง
        seatElement.classList.remove('selected');
        seatElement.classList.add('available');
        
        currentBooking.selectedSeats = currentBooking.selectedSeats.filter(
            seat => seat.id !== seatId
        );
    }
    
    updateBookingSummary();
    saveBookingData();
    validateStep1();
}

// อัปเดตสรุปการจอง
function updateBookingSummary() {
    const selectedSeatsElement = document.getElementById('selected-seats');
    const totalPriceElement = document.getElementById('total-price');
    
    if (currentBooking.selectedSeats.length === 0) {
        if (selectedSeatsElement) {
            selectedSeatsElement.textContent = 'ยังไม่ได้เลือกที่นั่ง';
        }
        currentBooking.totalPrice = 0;
    } else {
        const seatList = currentBooking.selectedSeats.map(seat => 
            `${seat.id} (${seat.price.toLocaleString()} บาท)`
        ).join(', ');
        
        if (selectedSeatsElement) {
            selectedSeatsElement.textContent = seatList;
        }
        
        currentBooking.totalPrice = currentBooking.selectedSeats.reduce(
            (total, seat) => total + seat.price, 0
        );
    }
    
    if (totalPriceElement) {
        totalPriceElement.textContent = `ราคารวม: ${currentBooking.totalPrice.toLocaleString()} บาท`;
    }
}

// ตั้งค่า Form Validation
function setupFormValidation() {
    // ฟอร์มข้อมูลผู้จอง
    const customerForm = document.getElementById('customer-form');
    if (customerForm) {
        const inputs = customerForm.querySelectorAll('input');
        inputs.forEach(input => {
            // Event 10: Input - ตรวจสอบข้อมูลขณะพิมพ์
            input.addEventListener('input', function() {
                validateInput(this);
                validateStep2();
            });
            
            // Event 11: Focus - โฟกัสที่ input
            input.addEventListener('focus', function() {
                this.style.borderColor = '#ffd700';
            });
            
            // Event 12: Blur - ออกจาก input
            input.addEventListener('blur', function() {
                if (this.value.trim() === '') {
                    this.style.borderColor = '#ff4444';
                } else if (this.checkValidity()) {
                    this.style.borderColor = '#44ff44';
                } else {
                    this.style.borderColor = '#ff4444';
                }
            });
        });
    }
    
    // ฟอร์มการชำระเงิน
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        const cardNumberInput = document.getElementById('card-number');
        const expiryInput = document.getElementById('expiry-date');
        const cvvInput = document.getElementById('cvv');
        
        // Format หมายเลขบัตรเครดิต
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', function() {
                let value = this.value.replace(/\D/g, '');
                value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
                this.value = value;
                validateStep3();
            });
        }
        
        // Format วันหมดอายุ
        if (expiryInput) {
            expiryInput.addEventListener('input', function() {
                let value = this.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                this.value = value;
                validateStep3();
            });
        }
        
        // CVV เฉพาะตัวเลข
        if (cvvInput) {
            cvvInput.addEventListener('input', function() {
                this.value = this.value.replace(/\D/g, '');
                validateStep3();
            });
        }
        
        const paymentInputs = paymentForm.querySelectorAll('input');
        paymentInputs.forEach(input => {
            input.addEventListener('input', validateStep3);
        });
    }
}

// ตรวจสอบความถูกต้องของ input
function validateInput(input) {
    const value = input.value.trim();
    
    switch(input.type) {
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        case 'tel':
            const phoneRegex = /^[0-9]{10}$/;
            return phoneRegex.test(value.replace(/[-\s]/g, ''));
        default:
            return value.length > 0;
    }
}

// ตรวจสอบ Step 1
function validateStep1() {
    const isValid = currentBooking.showtime && currentBooking.selectedSeats.length > 0;
    const nextButton = document.getElementById('next-step-1');
    if (nextButton) {
        nextButton.disabled = !isValid;
    }
}

// ตรวจสอบ Step 2
function validateStep2() {
    const form = document.getElementById('customer-form');
    if (!form) return;
    
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim() || !input.checkValidity()) {
            isValid = false;
        }
    });
    
    const nextButton = document.getElementById('next-step-2');
    if (nextButton) {
        nextButton.disabled = !isValid;
    }
}

// ตรวจสอบ Step 3
function validateStep3() {
    const form = document.getElementById('payment-form');
    if (!form) {
        console.log('Payment form not found');
        return;
    }
    
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
        }
    });
    
    console.log('Step 3 validation result:', isValid);
    
    const confirmButton = document.getElementById('confirm-booking');
    if (confirmButton) {
        confirmButton.disabled = !isValid;
        console.log('Confirm button disabled:', !isValid);
    } else {
        console.error('Confirm booking button not found');
    }
}

// ไปขั้นตอนถัดไป
function nextStep(stepNumber) {
    // บันทึกข้อมูลจากขั้นตอนปัจจุบัน
    if (stepNumber === 2) {
        // บันทึกข้อมูลจาก Step 1
        saveBookingData();
    } else if (stepNumber === 3) {
        // บันทึกข้อมูลจาก Step 2
        saveCustomerInfo();
    }
    
    // ซ่อนขั้นตอนปัจจุบัน
    const currentStep = document.querySelector('.booking-step:not([style*="display: none"])');
    if (currentStep) {
        currentStep.style.display = 'none';
    }
    
    // แสดงขั้นตอนถัดไป
    const nextStepElement = document.getElementById(`step-${stepNumber}`);
    if (nextStepElement) {
        nextStepElement.style.display = 'block';
        nextStepElement.classList.add('fade-in');
    }
    
    // อัปเดต step indicator
    updateStepIndicator(stepNumber);
    
    // อัปเดตสรุปสุดท้าย
    if (stepNumber === 3) {
        updateFinalSummary();
    }
}

// ย้อนกลับขั้นตอน
function prevStep(stepNumber) {
    const currentStep = document.querySelector('.booking-step:not([style*="display: none"])');
    if (currentStep) {
        currentStep.style.display = 'none';
    }
    
    const prevStepElement = document.getElementById(`step-${stepNumber}`);
    if (prevStepElement) {
        prevStepElement.style.display = 'block';
    }
    
    updateStepIndicator(stepNumber);
}

// อัปเดต step indicator
function updateStepIndicator(activeStep) {
    const steps = document.querySelectorAll('.step');
    steps.forEach((step, index) => {
        if (index + 1 <= activeStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// บันทึกข้อมูลลูกค้า
function saveCustomerInfo() {
    const form = document.getElementById('customer-form');
    if (form) {
        const formData = new FormData(form);
        currentBooking.customerInfo = {
            fullname: formData.get('fullname'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            idNumber: formData.get('id-number')
        };
        saveBookingData();
    }
}

// อัปเดตสรุปสุดท้าย
function updateFinalSummary() {
    const summaryElement = document.getElementById('final-booking-details');
    if (!summaryElement) return;
    
    const eventInfo = concertData[currentBooking.eventId];
    const seatList = currentBooking.selectedSeats.map(seat => seat.id).join(', ');
    
    summaryElement.innerHTML = `
        <div class="summary-section">
            <h5>🎵 คอนเสิร์ต: ${currentBooking.eventName}</h5>
            <p>📅 รอบการแสดง: ${formatShowtime(currentBooking.showtime)}</p>
            <p>📍 สถานที่: ${currentBooking.venue}</p>
        </div>
        <div class="summary-section">
            <h5>🎫 ที่นั่ง: ${seatList}</h5>
            <p>จำนวน: ${currentBooking.selectedSeats.length} ใบ</p>
            <p class="price">💰 ราคารวม: ${currentBooking.totalPrice.toLocaleString()} บาท</p>
        </div>
        <div class="summary-section">
            <h5>👤 ผู้จอง: ${currentBooking.customerInfo.fullname}</h5>
            <p>📧 ${currentBooking.customerInfo.email}</p>
            <p>📞 ${currentBooking.customerInfo.phone}</p>
        </div>
    `;
}

// ยืนยันการจอง
function confirmBooking() {
    console.log('confirmBooking() called');
    
    // ตรวจสอบข้อมูลการจองก่อน
    if (!currentBooking.eventId || currentBooking.selectedSeats.length === 0) {
        console.error('Missing booking data:', currentBooking);
        alert('ข้อมูลการจองไม่ครบถ้วน กรุณาเริ่มต้นใหม่');
        return;
    }
    
    // บันทึกข้อมูลการชำระเงิน
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        const formData = new FormData(paymentForm);
        currentBooking.paymentInfo = {
            cardNumber: formData.get('card-number'),
            expiryDate: formData.get('expiry-date'),
            cvv: formData.get('cvv'),
            cardholderName: formData.get('cardholder-name')
        };
        console.log('Payment info saved:', currentBooking.paymentInfo);
    }
    
    // สร้าง Booking ID
    const bookingId = generateBookingId();
    currentBooking.bookingId = bookingId;
    currentBooking.bookingDate = new Date().toISOString();
    
    console.log('Generated booking ID:', bookingId);
    console.log('Complete booking data:', currentBooking);
    
    // บันทึกข้อมูลสุดท้าย
    saveBookingData();
    
    // ไปหน้ายืนยัน
    console.log('Redirecting to confirm.html');
    window.location.href = 'confirm.html';
}

// สร้าง Booking ID
function generateBookingId() {
    const prefix = 'CB';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}${random}`;
}

// เริ่มต้นหน้ายืนยัน
function initializeConfirmPage() {
    loadBookingData();
    displayConfirmationDetails();
}

// แสดงรายละเอียดการยืนยัน
function displayConfirmationDetails() {
    console.log('displayConfirmationDetails() called');
    console.log('Current booking data:', currentBooking);
    
    if (!currentBooking.bookingId) {
        console.error('No booking ID found, redirecting to home');
        // ถ้าไม่มีข้อมูลการจอง ให้กลับไปหน้าแรก
        alert('ไม่พบข้อมูลการจอง กรุณาทำการจองใหม่');
        window.location.href = 'index.html';
        return;
    }
    
    // แสดง Booking ID
    const bookingIdElement = document.getElementById('booking-id');
    if (bookingIdElement) {
        bookingIdElement.textContent = currentBooking.bookingId;
    }
    
    // แสดงข้อมูลคอนเสิร์ต
    const eventInfo = concertData[currentBooking.eventId];
    document.getElementById('confirm-event-name').textContent = currentBooking.eventName;
    document.getElementById('confirm-showtime').textContent = formatShowtime(currentBooking.showtime);
    document.getElementById('confirm-venue').textContent = currentBooking.venue;
    
    // แสดงข้อมูลที่นั่ง
    const seatList = currentBooking.selectedSeats.map(seat => seat.id).join(', ');
    document.getElementById('confirm-seats').textContent = seatList;
    document.getElementById('confirm-ticket-count').textContent = `${currentBooking.selectedSeats.length} ใบ`;
    document.getElementById('confirm-total-price').textContent = `${currentBooking.totalPrice.toLocaleString()} บาท`;
    
    // แสดงข้อมูลผู้จอง
    document.getElementById('confirm-fullname').textContent = currentBooking.customerInfo.fullname;
    document.getElementById('confirm-email').textContent = currentBooking.customerInfo.email;
    document.getElementById('confirm-phone').textContent = currentBooking.customerInfo.phone;
    
    // แสดงข้อมูลการชำระเงิน (ซ่อนบางส่วน)
    const maskedCardNumber = currentBooking.paymentInfo.cardNumber.replace(/\d(?=\d{4})/g, '*');
    document.getElementById('confirm-card-number').textContent = maskedCardNumber;
    document.getElementById('confirm-cardholder').textContent = currentBooking.paymentInfo.cardholderName;
}

// จัดรูปแบบเวลาแสดง
function formatShowtime(showtime) {
    if (!showtime) return '';
    
    const [date, time] = showtime.split('-');
    const dateObj = new Date(date);
    const thaiDate = dateObj.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    return `${thaiDate} เวลา ${time} น.`;
}

// บันทึกข้อมูลลง localStorage
function saveBookingData() {
    try {
        localStorage.setItem('concertBooking', JSON.stringify(currentBooking));
        console.log('Booking data saved to localStorage');
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// โหลดข้อมูลจาก localStorage
function loadBookingData() {
    try {
        const savedData = localStorage.getItem('concertBooking');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            currentBooking = { ...currentBooking, ...parsedData };
            console.log('Booking data loaded from localStorage');
            
            // อัปเดต UI ถ้าอยู่ในหน้าจอง
            if (getCurrentPage() === 'booking') {
                restoreBookingUI();
            }
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

// คืนค่า UI จากข้อมูลที่บันทึกไว้
function restoreBookingUI() {
    // คืนค่ารอบการแสดง
    const showtimeSelect = document.getElementById('showtime-select');
    if (showtimeSelect && currentBooking.showtime) {
        showtimeSelect.value = currentBooking.showtime;
    }
    
    // คืนค่าที่นั่งที่เลือก
    if (currentBooking.selectedSeats && currentBooking.selectedSeats.length > 0) {
        setTimeout(() => {
            currentBooking.selectedSeats.forEach(seatInfo => {
                const seatElement = document.querySelector(`[data-seat-id="${seatInfo.id}"]`);
                if (seatElement && seatElement.classList.contains('available')) {
                    seatElement.classList.remove('available');
                    seatElement.classList.add('selected');
                }
            });
            updateBookingSummary();
            validateStep1();
        }, 100);
    }
    
    // คืนค่าข้อมูลลูกค้า
    if (currentBooking.customerInfo) {
        Object.keys(currentBooking.customerInfo).forEach(key => {
            const input = document.querySelector(`[name="${key}"], [name="${key.replace(/([A-Z])/g, '-$1').toLowerCase()}"]`);
            if (input) {
                input.value = currentBooking.customerInfo[key];
            }
        });
        validateStep2();
    }
}

// ฟังก์ชันสำหรับปุ่มต่างๆ
function bookEvent(eventId) {
    // ล้างข้อมูลการจองเก่า
    currentBooking = {
        eventId: null,
        eventName: '',
        venue: '',
        showtime: '',
        selectedSeats: [],
        totalPrice: 0,
        customerInfo: {},
        paymentInfo: {}
    };
    
    localStorage.removeItem('concertBooking');
    
    // ไปหน้าจองพร้อม parameter
    window.location.href = `booking.html?event=${eventId}`;
}

function goHome() {
    // ล้างข้อมูลการจอง
    localStorage.removeItem('concertBooking');
    window.location.href = 'index.html';
}

function printBooking() {
    window.print();
}

// Event 13: Beforeunload - ก่อนออกจากหน้า
window.addEventListener('beforeunload', function(e) {
    if (getCurrentPage() === 'booking' && 
        (currentBooking.selectedSeats.length > 0 || currentBooking.showtime)) {
        e.preventDefault();
        e.returnValue = 'คุณมีข้อมูลการจองที่ยังไม่ได้บันทึก ต้องการออกจากหน้านี้หรือไม่?';
    }
});

// Event 14: Resize - เปลี่ยนขนาดหน้าจอ
window.addEventListener('resize', function() {
    // ปรับขนาด seat map สำหรับ mobile
    const seatGrids = document.querySelectorAll('.seat-grid');
    seatGrids.forEach(grid => {
        if (window.innerWidth <= 768) {
            grid.style.gap = '4px';
        } else {
            grid.style.gap = '8px';
        }
    });
});

// Event 15: Submit - ป้องกันการ submit form โดยตรง
document.addEventListener('submit', function(e) {
    e.preventDefault();
    console.log('Form submission prevented - using custom handlers');
});

console.log('Concert Booking App initialized with 15+ JavaScript events');