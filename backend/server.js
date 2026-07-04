require("dotenv").config();

const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const QRCode = require("qrcode");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuid } = require("uuid");

const app = express();

app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5001;
const JWT_SECRET = "ticketbookingsecret";

// ==============================
// Upload Folder
// ==============================

if (!fs.existsSync("./uploads")) {
    fs.mkdirSync("./uploads");
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, "./uploads");
    },
    filename(req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==============================
// Dummy Users
// password = 123456
// ==============================

const users = [
    {
        id: "admin1",
        name: "Admin",
        email: "admin@test.com",
        password: bcrypt.hashSync("123456", 10),
        role: "admin",
    },
    {
        id: "org1",
        name: "Movie Organizer",
        email: "organiser@test.com",
        password: bcrypt.hashSync("123456", 10),
        role: "organiser",
    },
    {
        id: "cust1",
        name: "John",
        email: "john@test.com",
        password: bcrypt.hashSync("123456", 10),
        role: "customer",
    },
];

// ==============================
// Dummy Venues
// ==============================

const venues = [
    {
        id: "venue1",
        name: "City Mall Multiplex",
        rows: 5,
        cols: 8,
        categories: {
            Premium: 500,
            Standard: 300,
        },
    },
];

// ==============================
// Generate Seats
// ==============================

function generateSeats(rows, cols) {
    let seats = [];

    for (let i = 0; i < rows; i++) {

        for (let j = 1; j <= cols; j++) {

            const seatNumber =
                String.fromCharCode(65 + i) + j;

            seats.push({
                seatNo: seatNumber,

                category:
                    i < 2 ? "Premium" : "Standard",

                status: "available",

                holdBy: null,

                holdExpiry: null,

                bookingId: null,
            });
        }
    }

    return seats;
}

// ==============================
// Dummy Movies / Events
// ==============================

const events = [
    {
        id: "event1",

        title: "Avengers Endgame",

        type: "movie",

        venueId: "venue1",

        organiserId: "org1",

        poster: "",

        date: "2026-08-20",

        time: "7:00 PM",

        prices: {
            Premium: 500,
            Standard: 300,
        },

        seats: generateSeats(5, 8),
    },
];

// ==============================
// Other Dummy Collections
// ==============================

const bookings = [];

const waitlists = [];

const offers = [];

// ==============================
// JWT Token
// ==============================

function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            role: user.role,
            email: user.email,
        },
        JWT_SECRET,
        {
            expiresIn: "7d",
        }
    );
}

// ==============================
// Authentication
// ==============================

function auth(req, res, next) {

    const token = req.headers.authorization?.split(" ")[1];

    if (!token)
        return res.status(401).json({
            message: "No token",
        });

    try {

        req.user = jwt.verify(token, JWT_SECRET);

        next();

    } catch (err) {

        res.status(401).json({
            message: "Invalid Token",
        });
    }
}

// ==============================
// Role Middleware
// ==============================

function role(...roles) {

    return (req, res, next) => {

        if (!roles.includes(req.user.role))

            return res.status(403).json({
                message: "Access Denied",
            });

        next();
    };
}

// ==============================
// Utility Functions
// ==============================

function findEvent(id) {
    return events.find((e) => e.id === id);
}

function findSeat(event, seatNo) {
    return event.seats.find((s) => s.seatNo === seatNo);
}

function bookingReference() {
    return "BK-" + Date.now();
}

function offerReference() {
    return "OF-" + Date.now();
}

// ==============================
// Seat Hold TTL
// 10 Minutes
// ==============================

const HOLD_TIME = 10 * 60 * 1000;

const OFFER_TIME = 5 * 60 * 1000;

// ==============================
// Seat Hold Auto Release Scheduler
// ==============================

setInterval(() => {

    const now = Date.now();

    events.forEach(event => {

        event.seats.forEach(seat => {

            if (
                seat.status === "held" &&
                seat.holdExpiry &&
                seat.holdExpiry < now
            ) {

                console.log(`Released ${seat.seatNo}`);

                seat.status = "available";
                seat.holdBy = null;
                seat.holdExpiry = null;
            }

        });

    });

}, 5000);

// ==============================
// Waitlist Offer Scheduler
// ==============================

setInterval(() => {

    const now = Date.now();

    for (let i = offers.length - 1; i >= 0; i--) {

        const offer = offers[i];

        if (offer.expiry < now) {

            console.log("Offer expired");

            const queue = waitlists.filter(
                w =>
                    w.eventId === offer.eventId &&
                    w.category === offer.category
            );

            if (queue.length > 0) {

                queue.sort((a, b) => a.joinedAt - b.joinedAt);

                const nextCustomer = queue[0];

                offers.push({
                    id: uuid(),
                    eventId: offer.eventId,
                    customerId: nextCustomer.customerId,
                    category: offer.category,
                    expiry: Date.now() + OFFER_TIME,
                });

                console.log(
                    "Offer moved to next customer."
                );
            }

            offers.splice(i, 1);
        }

    }

}, 5000);

// ==============================
// Register
// ==============================

app.post("/register", async (req, res) => {

    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role)
        return res.status(400).json({
            message: "Missing Fields",
        });

    const exists = users.find(
        u => u.email === email
    );

    if (exists)
        return res.status(400).json({
            message: "Email already exists",
        });

    const user = {

        id: uuid(),

        name,

        email,

        password: await bcrypt.hash(password, 10),

        role,
    };

    users.push(user);

    res.json({
        message: "Registered Successfully",
    });

});

// ==============================
// Login
// ==============================

app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    const user = users.find(
        u => u.email === email
    );

    if (!user)
        return res.status(404).json({
            message: "User not found",
        });

    const valid = await bcrypt.compare(
        password,
        user.password
    );

    if (!valid)
        return res.status(400).json({
            message: "Wrong Password",
        });

    const token = generateToken(user);

    res.json({
        token,
        role: user.role,
        user,
    });

});

// ==============================
// Profile
// ==============================

app.get("/profile", auth, (req, res) => {

    const user = users.find(
        u => u.id === req.user.id
    );

    res.json(user);

});

// ==============================
// Get All Venues
// ==============================

app.get("/venues", (req, res) => {

    res.json(venues);

});

// ==============================
// Create Venue
// Admin Only
// ==============================

app.post(
    "/venues",
    auth,
    role("admin"),
    (req, res) => {

        const {
            name,
            rows,
            cols,
            categories,
        } = req.body;

        const venue = {

            id: uuid(),

            name,

            rows,

            cols,

            categories,
        };

        venues.push(venue);

        res.json({
            message: "Venue Created",
            venue,
        });

    }
);

// ==============================
// Delete Venue
// ==============================

app.delete(
    "/venues/:id",
    auth,
    role("admin"),
    (req, res) => {

        const index = venues.findIndex(
            v => v.id === req.params.id
        );

        if (index === -1)
            return res.status(404).json({
                message: "Venue Not Found",
            });

        venues.splice(index, 1);

        res.json({
            message: "Venue Deleted",
        });

    }
);

// ==============================
// Create Event
// Organiser
// ==============================

app.post(
    "/events",
    auth,
    role("organiser"),
    upload.single("poster"),
    (req, res) => {

        const {
            title,
            type,
            venueId,
            date,
            time,
            premiumPrice,
            standardPrice,
        } = req.body;

        const venue = venues.find(
            v => v.id === venueId
        );

        if (!venue)
            return res.status(404).json({
                message: "Venue not found",
            });

        const event = {

            id: uuid(),

            title,

            type,

            venueId,

            organiserId: req.user.id,

            poster: req.file
                ? "/uploads/" + req.file.filename
                : "",

            date,

            time,

            prices: {

                Premium: Number(premiumPrice),

                Standard: Number(standardPrice),
            },

            seats: generateSeats(
                venue.rows,
                venue.cols
            ),
        };

        events.push(event);

        res.json({
            message: "Event Created",
            event,
        });

    }
);

// ==============================
// All Events
// ==============================

app.get("/events", (req, res) => {

    res.json(events);

});

// ==============================
// Single Event
// ==============================

app.get("/events/:id", (req, res) => {

    const event = findEvent(req.params.id);

    if (!event)
        return res.status(404).json({
            message: "Event Not Found",
        });

    res.json(event);

});

// ==============================
// Seat Map
// ==============================

app.get("/events/:id/seats", (req, res) => {

    const event = findEvent(req.params.id);

    if (!event)
        return res.status(404).json({
            message: "Event not found",
        });

    res.json(event.seats);

});

// ==============================
// Hold Seats
// ==============================

app.post(
    "/events/:id/hold",
    auth,
    role("customer"),
    (req, res) => {

        const { seats } = req.body;

        const event = findEvent(req.params.id);

        if (!event)
            return res.status(404).json({
                message: "Event not found",
            });

        // Concurrency Protection
        for (const seatNo of seats) {

            const seat = findSeat(event, seatNo);

            if (!seat)
                return res.status(404).json({
                    message: `${seatNo} not found`,
                });

            if (seat.status !== "available") {
                return res.status(400).json({
                    message: `${seatNo} already held/booked`,
                });
            }
        }

        // Hold Seats
        for (const seatNo of seats) {

            const seat = findSeat(event, seatNo);

            seat.status = "held";
            seat.holdBy = req.user.id;
            seat.holdExpiry = Date.now() + HOLD_TIME;
        }

        res.json({
            message: "Seats held successfully",
            expiresAt: Date.now() + HOLD_TIME,
        });

    }
);

// ==============================
// Confirm Booking
// ==============================

app.post(
    "/events/:id/book",
    auth,
    role("customer"),
    async (req, res) => {

        const { seats } = req.body;

        const event = findEvent(req.params.id);

        if (!event)
            return res.status(404).json({
                message: "Event not found",
            });

        let total = 0;

        for (const seatNo of seats) {

            const seat = findSeat(event, seatNo);

            if (
                !seat ||
                seat.status !== "held" ||
                seat.holdBy !== req.user.id
            ) {
                return res.status(400).json({
                    message: `${seatNo} not held by you`,
                });
            }

            total += event.prices[seat.category];
        }

        const booking = {

            id: uuid(),

            bookingReference: bookingReference(),

            eventId: event.id,

            customerId: req.user.id,

            seats,

            total,

            createdAt: new Date(),
        };

        bookings.push(booking);

        for (const seatNo of seats) {

            const seat = findSeat(event, seatNo);

            seat.status = "booked";
            seat.bookingId = booking.id;
            seat.holdBy = null;
            seat.holdExpiry = null;
        }

        const qr = await QRCode.toDataURL(
            booking.bookingReference
        );

        const user = users.find(
            u => u.id === req.user.id
        );

        try {
            console.log("Booking Successful");
            console.log("Booking Reference:", booking.bookingReference);

        } catch (err) {

            console.log("Mail Error");
 
        }

        res.json({

            message: "Booking Confirmed",

            booking,

            qr,
        });

    }
);

// ==============================
// Join Waitlist
// ==============================

app.post(
    "/events/:id/waitlist",
    auth,
    role("customer"),
    (req, res) => {

        const { category } = req.body;

        waitlists.push({

            id: uuid(),

            eventId: req.params.id,

            customerId: req.user.id,

            category,

            joinedAt: Date.now(),
        });

        res.json({

            message: "Added to waitlist",

        });

    }
);

// ==============================
// Booking History
// ==============================

app.get(
    "/bookings",
    auth,
    role("customer"),
    (req, res) => {

        const history = bookings.filter(
            b => b.customerId === req.user.id
        );

        res.json(history);

    }
);

// ==============================
// Cancel Booking
// ==============================

app.delete(
    "/bookings/:id",
    auth,
    role("customer"),
    async (req, res) => {

        const booking = bookings.find(
            b => b.id === req.params.id
        );

        if (!booking)
            return res.status(404).json({
                message: "Booking not found",
            });

        if (booking.customerId !== req.user.id)
            return res.status(403).json({
                message: "Not your booking",
            });

        const event = findEvent(booking.eventId);

        booking.seats.forEach(seatNo => {

            const seat = findSeat(event, seatNo);

            seat.status = "available";
            seat.bookingId = null;

            // =========================
            // Waitlist Auto Assignment
            // =========================

            const queue = waitlists
                .filter(
                    w =>
                        w.eventId === event.id &&
                        w.category === seat.category
                )
                .sort((a, b) => a.joinedAt - b.joinedAt);

            if (queue.length > 0) {

                const nextCustomer = queue[0];

                offers.push({

                    id: uuid(),

                    eventId: event.id,

                    customerId:
                        nextCustomer.customerId,

                    category: seat.category,

                    seatNo,

                    expiry:
                        Date.now() + OFFER_TIME,
                });

                const customer = users.find(
                    u => u.id === nextCustomer.customerId
                );

                if (customer) {

                    transporter
                        .sendMail({

                            from: process.env.EMAIL,

                            to: customer.email,

                            subject: "Seat Available",

                            html: `
                            <h2>A seat is available!</h2>

                            <p>
                            Seat ${seatNo} is reserved for you.

                            Complete booking within
                            5 minutes.
                            </p>
                            `,
                        })
                        .catch(console.log);
                }

                const index = waitlists.findIndex(
                    w => w.id === nextCustomer.id
                );

                if (index !== -1)
                    waitlists.splice(index, 1);
            }

        });

        const index = bookings.findIndex(
            b => b.id === booking.id
        );

        bookings.splice(index, 1);

        res.json({
            message: "Booking Cancelled",
        });

    }
);

// ==============================
// My Waitlist Offers
// ==============================

app.get(
    "/offers",
    auth,
    role("customer"),
    (req, res) => {

        const myOffers = offers.filter(
            o => o.customerId === req.user.id
        );

        res.json(myOffers);

    }
);

// ==============================
// Accept Waitlist Offer
// ==============================

app.post(
    "/offers/:id/accept",
    auth,
    role("customer"),
    async (req, res) => {

        const offer = offers.find(
            o => o.id === req.params.id
        );

        if (!offer)
            return res.status(404).json({
                message: "Offer not found",
            });

        if (offer.customerId !== req.user.id)
            return res.status(403).json({
                message: "Invalid Offer",
            });

        if (offer.expiry < Date.now())
            return res.status(400).json({
                message: "Offer Expired",
            });

        const event = findEvent(offer.eventId);

        const seat = findSeat(
            event,
            offer.seatNo
        );

        if (!seat)
            return res.status(404).json({
                message: "Seat missing",
            });

        seat.status = "booked";

        const booking = {

            id: uuid(),

            bookingReference:
                bookingReference(),

            customerId: req.user.id,

            eventId: event.id,

            seats: [offer.seatNo],

            total:
                event.prices[seat.category],

            createdAt: new Date(),
        };

        bookings.push(booking);

        const qr = await QRCode.toDataURL(
            booking.bookingReference
        );

        const customer = users.find(
            u => u.id === req.user.id
        );

        transporter
            .sendMail({

                from: process.env.EMAIL,

                to: customer.email,

                subject: "Booking Confirmed",

                html: `
                    <h2>Your Booking is Confirmed</h2>

                    <p>${booking.bookingReference}</p>

                    <img src="${qr}" />
                `,
            })
            .catch(console.log);

        const index = offers.findIndex(
            o => o.id === offer.id
        );

        offers.splice(index, 1);

        res.json({

            message: "Booking Successful",

            booking,
        });

    }
);

// ==============================
// Organiser Summary
// ==============================

app.get(
    "/organiser/summary",
    auth,
    role("organiser"),
    (req, res) => {

        const organiserEvents =
            events.filter(
                e =>
                    e.organiserId === req.user.id
            );

        const summary = organiserEvents.map(
            event => {

                const eventBookings =
                    bookings.filter(
                        b =>
                            b.eventId === event.id
                    );

                const revenue =
                    eventBookings.reduce(
                        (sum, booking) =>
                            sum + booking.total,
                        0
                    );

                return {

                    eventId: event.id,

                    title: event.title,

                    bookings:
                        eventBookings.length,

                    revenue,
                };

            }
        );

        res.json(summary);

    }
);

// ==============================
// Dashboard Statistics
// ==============================

app.get("/stats", (req, res) => {

    res.json({

        users: users.length,

        venues: venues.length,

        events: events.length,

        bookings: bookings.length,

        waitlist: waitlists.length,

        offers: offers.length,
    });

});

// ==============================
// Home Route
// ==============================

app.get("/", (req, res) => {

    res.json({

        message:
            "Ticket Booking Backend Running",

        version: "1.0",

        endpoints: [

            "/register",

            "/login",

            "/venues",

            "/events",

            "/events/:id",

            "/events/:id/seats",

            "/events/:id/hold",

            "/events/:id/book",

            "/events/:id/waitlist",

            "/bookings",

            "/offers",

            "/organiser/summary",

            "/stats",
        ],
    });

});

// ==============================
// Server
// ==============================

app.listen(PORT, () => {

    console.log(
        `Server Running On Port ${PORT}`
    );

});

