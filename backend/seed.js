/**
 * Database Seed Script
 * OpenTrip MIS - Approval Workflow
 */
const { sequelize } = require('./_lib/database');
const { User, Trip, Biaya, Lap } = require('./_lib/models');

const seed = async () => {
    try {
        console.log('🚀 Starting database seed...\n');

        // Sync database first
        await sequelize.sync({ alter: true });
        console.log('✅ Database synced\n');

        // ============================================
        // SEED USERS
        // ============================================
        console.log('👥 Seeding users...');

        // Create manager user
        const [manager, managerCreated] = await User.findOrCreate({
            where: { email: 'manager@opentrip.id' },
            defaults: {
                name: 'Manager User',
                email: 'manager@opentrip.id',
                password: 'kelompok5',
                role: 'manager',
                isActive: true
            }
        });

        if (managerCreated) {
            console.log('   ✅ Created manager: manager@opentrip.id (password: kelompok5)');
        } else {
            // Update password - hook will hash it on save
            manager.name = 'Manager User';
            manager.password = 'kelompok5';
            manager.role = 'manager';
            manager.isActive = true;
            await manager.save();
            console.log('   ✅ Updated manager: manager@opentrip.id');
        }

        // Create admin user
        const [admin, adminCreated] = await User.findOrCreate({
            where: { email: 'admin@opentrip.id' },
            defaults: {
                name: 'Admin User',
                email: 'admin@opentrip.id',
                password: 'kelompok5',
                role: 'admin',
                isActive: true
            }
        });

        if (adminCreated) {
            console.log('   ✅ Created admin: admin@opentrip.id (password: kelompok5)');
        } else {
            // Update password - hook will hash it on save
            admin.name = 'Admin User';
            admin.password = 'kelompok5';
            admin.role = 'admin';
            admin.isActive = true;
            await admin.save();
            console.log('   ✅ Updated admin: admin@opentrip.id');
        }

        console.log('');

        // ============================================
        // SEED TRIPS
        // ============================================
        console.log('🗺️  Seeding trips...');

        // Approved trips (existing, visible to all)
        const approvedTrips = [
            {
                nama: 'Trip Bromo Sunrise',
                tanggal: '2026-07-20',
                lokasi: 'Bromo, Jawa Timur',
                kuota: 25,
                peserta: 18,
                pendapatan: 22500000,
                biaya: { transport: 5000000, akomodasi: 3000000, konsumsi: 2000000, guide: 1000000, lainnya: 500000 },
                status: 'tersedia',
                approval_status: 'approved',
                submitted_by: admin.id,
                approved_by: manager.id,
                approved_at: new Date()
            },
            {
                nama: 'Trip Raja Ampat Adventure',
                tanggal: '2026-08-05',
                lokasi: 'Raja Ampat, Papua',
                kuota: 15,
                peserta: 12,
                pendapatan: 45000000,
                biaya: { transport: 12000000, akomodasi: 8000000, konsumsi: 4000000, guide: 2000000, lainnya: 2000000 },
                status: 'tersedia',
                approval_status: 'approved',
                submitted_by: admin.id,
                approved_by: manager.id,
                approved_at: new Date()
            },
            {
                nama: 'Trip Yogyakarta Heritage',
                tanggal: '2026-07-15',
                lokasi: 'Yogyakarta',
                kuota: 30,
                peserta: 25,
                pendapatan: 18750000,
                biaya: { transport: 3000000, akomodasi: 2500000, konsumsi: 1500000, guide: 1000000, lainnya: 500000 },
                status: 'hampir_penuh',
                approval_status: 'approved',
                submitted_by: admin.id,
                approved_by: manager.id,
                approved_at: new Date()
            }
        ];

        for (const tripData of approvedTrips) {
            const [trip, created] = await Trip.findOrCreate({
                where: { nama: tripData.nama, lokasi: tripData.lokasi },
                defaults: tripData
            });

            if (created) {
                console.log(`   ✅ Created approved trip: ${trip.nama}`);

                // Create biaya entries
                const biayaData = tripData.biaya;
                for (const [jenis, nominal] of Object.entries(biayaData)) {
                    if (nominal > 0) {
                        await Biaya.create({
                            trip_id: trip.id,
                            jenis_biaya: jenis,
                            nominal: nominal
                        });
                    }
                }

                // Generate laporan
                const totalBiaya = Object.values(biayaData).reduce((a, b) => a + b, 0);
                const profit = tripData.pendapatan - totalBiaya;

                await Lap.create({
                    trip_id: trip.id,
                    total_pemasukan: tripData.pendapatan,
                    total_biaya: totalBiaya,
                    profit_loss: profit,
                    status_laporan: 'final',
                    generated_at: new Date()
                });
            } else {
                console.log(`   ⏭️  Skipped existing trip: ${trip.nama}`);
            }
        }

        console.log('');

        // Pending trips (for approval demo)
        console.log('🗺️  Creating pending trips for approval demo...');

        const pendingTrips = [
            {
                nama: 'Trip Labuan Bajo Premium',
                tanggal: '2026-08-15',
                lokasi: 'Labuan Bajo, NTT',
                kuota: 20,
                peserta: 0,
                pendapatan: 30000000,
                biaya: { transport: 8000000, akomodasi: 5000000, konsumsi: 3000000, guide: 2000000, lainnya: 1000000 },
                status: 'tersedia',
                approval_status: 'pending',
                submitted_by: admin.id,
                submitted_at: new Date()
            },
            {
                nama: 'Trip Dieng Plateau',
                tanggal: '2026-07-25',
                lokasi: 'Dieng, Jawa Tengah',
                kuota: 25,
                peserta: 0,
                pendapatan: 12500000,
                biaya: { transport: 3000000, akomodasi: 2000000, konsumsi: 1500000, guide: 1000000, lainnya: 500000 },
                status: 'tersedia',
                approval_status: 'pending',
                submitted_by: admin.id,
                submitted_at: new Date()
            }
        ];

        for (const tripData of pendingTrips) {
            const [trip, created] = await Trip.findOrCreate({
                where: { nama: tripData.nama, lokasi: tripData.lokasi },
                defaults: tripData
            });

            if (created) {
                console.log(`   ⏳ Created pending trip: ${trip.nama} (needs approval)`);
            } else {
                console.log(`   ⏭️  Skipped existing: ${trip.nama}`);
            }
        }

        console.log('');

        // ============================================
        // SUMMARY
        // ============================================
        console.log('='.repeat(50));
        console.log('📊 SEED SUMMARY');
        console.log('='.repeat(50));

        const totalUsers = await User.count();
        const totalTrips = await Trip.count();
        const approvedCount = await Trip.count({ where: { approval_status: 'approved' } });
        const pendingCount = await Trip.count({ where: { approval_status: 'pending' } });

        console.log(`   Users: ${totalUsers}`);
        console.log(`   Total Trips: ${totalTrips}`);
        console.log(`   - Approved: ${approvedCount}`);
        console.log(`   - Pending: ${pendingCount}`);
        console.log('');

        console.log('🔐 LOGIN CREDENTIALS');
        console.log('-'.repeat(30));
        console.log('   Manager: manager@opentrip.id / kelompok5');
        console.log('   Admin:   admin@opentrip.id / kelompok5');
        console.log('');

        console.log('✅ Seed completed successfully!\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seed();
