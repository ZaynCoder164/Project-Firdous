from django.core.management.base import BaseCommand
from hotel.models import Room


SEED_ROOMS = [
    {
        'name': 'Classic Standard Room',
        'description': 'A comfortable and elegantly furnished room offering a perfect blend of modern amenities and timeless style. Ideal for business travelers and couples seeking a refined stay.',
        'room_type': 'standard',
        'price_per_night': 8999.00,
        'capacity': 2,
        'floor_number': 2,
        'room_number': '201',
        'amenities': ['King Bed', 'Free WiFi', 'Air Conditioning', 'Flat-screen TV', 'Mini Bar', 'Room Service', 'En-suite Bathroom'],
        'images': [
            'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 320,
        'is_featured': False,
    },
    {
        'name': 'Deluxe Garden View',
        'description': 'Wake up to serene garden vistas in this beautifully appointed deluxe room. Featuring premium furnishings, a spacious layout, and thoughtfully curated amenities.',
        'room_type': 'deluxe',
        'price_per_night': 14999.00,
        'capacity': 2,
        'floor_number': 3,
        'room_number': '301',
        'amenities': ['King Bed', 'Garden View', 'Free WiFi', 'Air Conditioning', 'Smart TV', 'Mini Bar', 'Bathtub & Shower', 'Seating Area', 'Room Service'],
        'images': [
            'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 480,
        'is_featured': True,
    },
    {
        'name': 'Premium Suite',
        'description': 'Experience unparalleled luxury in our spacious suite featuring a separate living area, premium amenities, and breathtaking views.',
        'room_type': 'suite',
        'price_per_night': 28999.00,
        'capacity': 3,
        'floor_number': 8,
        'room_number': '801',
        'amenities': ['King Bed', 'Separate Living Room', 'City View', 'Free WiFi', '55" Smart TV', 'Premium Mini Bar', 'Jacuzzi', 'Butler Service', 'Complimentary Breakfast', 'Airport Transfer'],
        'images': [
            'https://images.pexels.com/photos/262048/pexels-photo-262048.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/1268871/pexels-photo-1268871.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 850,
        'is_featured': True,
    },
    {
        'name': 'Presidential Suite',
        'description': 'The pinnacle of luxury. Our Presidential Suite offers panoramic city views, private terrace, dedicated butler, and the finest amenities available.',
        'room_type': 'presidential',
        'price_per_night': 69999.00,
        'capacity': 4,
        'floor_number': 10,
        'room_number': '1001',
        'amenities': ['Master Bedroom', 'Second Bedroom', 'Private Terrace', 'Panoramic City View', 'Private Kitchen', 'Dedicated Butler', 'Jacuzzi & Steam Room', '4K Smart TVs', 'Premium Bar', 'Limousine Service', 'Complimentary Spa'],
        'images': [
            'https://images.pexels.com/photos/189296/pexels-photo-189296.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/3201766/pexels-photo-3201766.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 2200,
        'is_featured': True,
    },
    {
        'name': 'Deluxe Pool View',
        'description': 'Enjoy stunning pool and landscape views from this beautifully designed deluxe room with private balcony and easy pool deck access.',
        'room_type': 'deluxe',
        'price_per_night': 17999.00,
        'capacity': 2,
        'floor_number': 4,
        'room_number': '401',
        'amenities': ['Queen Bed', 'Pool View', 'Private Balcony', 'Free WiFi', 'Smart TV', 'Mini Bar', 'Walk-in Shower', 'Room Service'],
        'images': [
            'https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/2291624/pexels-photo-2291624.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 520,
        'is_featured': True,
    },
    {
        'name': 'Junior Suite',
        'description': 'A sophisticated junior suite offering extra space and premium comforts. Ideal for longer stays or guests who appreciate room to unwind.',
        'room_type': 'suite',
        'price_per_night': 22999.00,
        'capacity': 2,
        'floor_number': 6,
        'room_number': '601',
        'amenities': ['King Bed', 'Sitting Area', 'City View', 'Free WiFi', 'Smart TV', 'Mini Kitchen', 'Soaking Tub', 'Room Service', 'Complimentary Breakfast'],
        'images': [
            'https://images.pexels.com/photos/3659683/pexels-photo-3659683.jpeg?auto=compress&cs=tinysrgb&w=800',
            'https://images.pexels.com/photos/1743231/pexels-photo-1743231.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        'status': 'available',
        'size_sqft': 650,
        'is_featured': False,
    },
]


class Command(BaseCommand):
    help = 'Seed the database with initial room data'

    def handle(self, *args, **options):
        created_count = 0
        for room_data in SEED_ROOMS:
            _, created = Room.objects.get_or_create(
                room_number=room_data['room_number'],
                defaults=room_data,
            )
            if created:
                created_count += 1

        if created_count:
            self.stdout.write(self.style.SUCCESS(f'Seeded {created_count} rooms.'))
        else:
            self.stdout.write(self.style.WARNING('All rooms already exist. Skipping seed.'))
