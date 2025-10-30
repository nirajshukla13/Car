"""
MongoDB Backup Script
Creates a backup of the database using mongodump
"""
import os
import subprocess
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

def backup_database():
    """
    Create a backup of the MongoDB database
    """
    # Get MongoDB connection details
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'ridebazaar_india')
    
    # Create backup directory
    backup_dir = ROOT_DIR / 'backups'
    backup_dir.mkdir(exist_ok=True)
    
    # Create timestamped backup folder
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_path = backup_dir / f'backup_{timestamp}'
    
    print(f"🔄 Starting MongoDB backup...")
    print(f"📁 Database: {db_name}")
    print(f"💾 Backup location: {backup_path}")
    
    try:
        # Run mongodump command
        cmd = [
            'mongodump',
            '--uri', mongo_url,
            '--db', db_name,
            '--out', str(backup_path)
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print(f"\n✅ Backup completed successfully!")
            print(f"📦 Backup saved to: {backup_path}")
            
            # Calculate backup size
            total_size = sum(f.stat().st_size for f in backup_path.rglob('*') if f.is_file())
            size_mb = total_size / (1024 * 1024)
            print(f"📊 Backup size: {size_mb:.2f} MB")
            
            # List backup contents
            print(f"\n📋 Backed up collections:")
            db_backup_dir = backup_path / db_name
            if db_backup_dir.exists():
                collections = [f.stem for f in db_backup_dir.glob('*.bson')]
                for collection in collections:
                    print(f"  ✓ {collection}")
            
            return True
        else:
            print(f"\n❌ Backup failed!")
            print(f"Error: {result.stderr}")
            return False
            
    except FileNotFoundError:
        print("\n❌ Error: mongodump not found!")
        print("\n📝 Please install MongoDB Database Tools:")
        print("   Windows: Download from https://www.mongodb.com/try/download/database-tools")
        print("   Linux: sudo apt-get install mongodb-database-tools")
        print("   Mac: brew install mongodb-database-tools")
        return False
    except Exception as e:
        print(f"\n❌ Backup failed with error: {str(e)}")
        return False

def restore_database(backup_path):
    """
    Restore a backup of the MongoDB database
    
    Args:
        backup_path: Path to the backup directory
    """
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'ridebazaar_india')
    
    backup_path = Path(backup_path)
    if not backup_path.exists():
        print(f"❌ Backup directory not found: {backup_path}")
        return False
    
    print(f"🔄 Restoring MongoDB backup...")
    print(f"📁 Database: {db_name}")
    print(f"📦 Backup source: {backup_path}")
    
    try:
        # Run mongorestore command
        cmd = [
            'mongorestore',
            '--uri', mongo_url,
            '--db', db_name,
            '--drop',  # Drop collections before restoring
            str(backup_path / db_name)
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print(f"\n✅ Restore completed successfully!")
            return True
        else:
            print(f"\n❌ Restore failed!")
            print(f"Error: {result.stderr}")
            return False
            
    except FileNotFoundError:
        print("\n❌ Error: mongorestore not found!")
        print("\n📝 Please install MongoDB Database Tools:")
        print("   Windows: Download from https://www.mongodb.com/try/download/database-tools")
        return False
    except Exception as e:
        print(f"\n❌ Restore failed with error: {str(e)}")
        return False

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == 'restore':
        if len(sys.argv) < 3:
            print("Usage: python backup_database.py restore <backup_path>")
            sys.exit(1)
        restore_database(sys.argv[2])
    else:
        backup_database()
