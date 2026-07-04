#!/bin/bash

BASE="http://localhost:5001"
OUT="res.txt"

rm -f "$OUT"

print_header() {
    echo "" >> "$OUT"
    echo "==================================================" >> "$OUT"
    echo "$1" >> "$OUT"
    echo "==================================================" >> "$OUT"
}

run() {
    TITLE="$1"
    CMD="$2"

    print_header "$TITLE"

    echo "$CMD" >> "$OUT"
    echo "" >> "$OUT"

    eval "$CMD" >> "$OUT" 2>&1
}

###############################################
# PUBLIC APIS
###############################################

run "HOME" \
"curl -s $BASE/"

run "STATS" \
"curl -s $BASE/stats"

run "GET VENUES" \
"curl -s $BASE/venues"

run "GET EVENTS" \
"curl -s $BASE/events"

run "GET SINGLE EVENT" \
"curl -s $BASE/events/event1"

run "GET SEAT MAP" \
"curl -s $BASE/events/event1/seats"

###############################################
# REGISTER
###############################################

EMAIL="user$(date +%s)@test.com"

run "REGISTER CUSTOMER" \
"curl -s -X POST $BASE/register \
-H 'Content-Type: application/json' \
-d '{\"name\":\"Test User\",\"email\":\"$EMAIL\",\"password\":\"123456\",\"role\":\"customer\"}'"

###############################################
# LOGIN CUSTOMER
###############################################

print_header "LOGIN CUSTOMER"

LOGIN=$(curl -s \
-X POST \
"$BASE/login" \
-H "Content-Type: application/json" \
-d '{"email":"john@test.com","password":"123456"}')

echo "$LOGIN" >> "$OUT"

TOKEN=$(echo "$LOGIN" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

echo "" >> "$OUT"
echo "TOKEN = $TOKEN" >> "$OUT"

###############################################
# PROFILE
###############################################

run "PROFILE" \
"curl -s \
-H 'Authorization: Bearer $TOKEN' \
$BASE/profile"

###############################################
# HOLD
###############################################

run "HOLD SEATS" \
"curl -s \
-X POST \
$BASE/events/event1/hold \
-H 'Authorization: Bearer $TOKEN' \
-H 'Content-Type: application/json' \
-d '{\"seats\":[\"A1\",\"A2\"]}'"

###############################################
# BOOK
###############################################

run "BOOK SEATS" \
"curl -s \
-X POST \
$BASE/events/event1/book \
-H 'Authorization: Bearer $TOKEN' \
-H 'Content-Type: application/json' \
-d '{\"seats\":[\"A1\",\"A2\"]}'"

###############################################
# HISTORY
###############################################

run "BOOKING HISTORY" \
"curl -s \
-H 'Authorization: Bearer $TOKEN' \
$BASE/bookings"

###############################################
# WAITLIST
###############################################

run "JOIN WAITLIST" \
"curl -s \
-X POST \
$BASE/events/event1/waitlist \
-H 'Authorization: Bearer $TOKEN' \
-H 'Content-Type: application/json' \
-d '{\"category\":\"Premium\"}'"

###############################################
# OFFERS
###############################################

run "GET OFFERS" \
"curl -s \
-H 'Authorization: Bearer $TOKEN' \
$BASE/offers"

###############################################
# ORGANISER LOGIN
###############################################

print_header "LOGIN ORGANISER"

ORG_LOGIN=$(curl -s \
-X POST \
"$BASE/login" \
-H "Content-Type: application/json" \
-d '{"email":"organiser@test.com","password":"123456"}')

echo "$ORG_LOGIN" >> "$OUT"

ORG_TOKEN=$(echo "$ORG_LOGIN" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

echo "" >> "$OUT"
echo "ORGANISER TOKEN = $ORG_TOKEN" >> "$OUT"

###############################################
# ORGANISER SUMMARY
###############################################

run "ORGANISER SUMMARY" \
"curl -s \
-H 'Authorization: Bearer $ORG_TOKEN' \
$BASE/organiser/summary"

###############################################
# FINAL STATS
###############################################

run "FINAL STATS" \
"curl -s $BASE/stats"

###############################################

echo ""
echo "==========================================" >> "$OUT"
echo "ALL TESTS COMPLETED" >> "$OUT"
echo "==========================================" >> "$OUT"

echo ""
echo "✅ All tests completed."
echo "📄 Results saved to res.txt"